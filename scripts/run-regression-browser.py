#!/usr/bin/env python3
"""Generate and run isolated browser regression cases on the local validation stack."""

import argparse
import csv
import json
import os
import subprocess
import time
import uuid
from contextlib import contextmanager
from dataclasses import asdict
from itertools import combinations, product

from booking_fixture import ROOT, now
from browser_session import require_validation, session
from regression_cases import CHECKOUT_FACTORS, generate
from regression_fixtures import RegressionFixture, notification, sql
from regression_mail import verify_language, verify_reminder, verify_void

SCENARIOS = ROOT / "tests/e2e"
WORKFLOWS = {
    "QTY": "selection", "TERMS": "selection",
    "PAIR": "checkout", "CARD": "checkout", "TIME": "checkout",
}
COLUMNS = {
    "id": "Mã ca", "technique": "Kỹ thuật", "reference": "Tham chiếu",
    "data": "Dữ liệu", "steps": "Các bước", "expected": "Mong đợi",
    "status": "Kết quả", "evidence": "Thực tế", "count": "Số kiểm tra đạt",
    "duration": "Giây", "failure": "Lỗi"
}


def catalogue():
    cases = list(generate())
    if len(set(c.id for c in cases)) != len(cases):
        raise ValueError("Duplicate case ID")
    # Check the generator independently against every pair of input domains.
    rows = [c.data for c in cases if c.group == "PAIR"]
    for a, b in combinations(CHECKOUT_FACTORS, 2):
        required = set(product(CHECKOUT_FACTORS[a], CHECKOUT_FACTORS[b]))
        if {(r[a], r[b]) for r in rows} != required:
            raise ValueError(f"Incomplete or invalid pairwise coverage: {a}, {b}")
    return cases


def workflow(case):
    name = WORKFLOWS.get(case.group, case.group.lower())
    script = (SCENARIOS / (name + ".js")).read_text()
    return (SCENARIOS / "browser.js").read_text().replace("__SCENARIO__", script.strip())


def verify_artifacts(case, data, report, output):
    if case.group == "PDF":
        pdf = output / (case.id + ".pdf")
        try:
            result = subprocess.run(["pdftotext", "-layout", str(pdf), "-"], timeout=15,
                                    capture_output=True, text=True, check=True)
            for key in ("ticket", "order"):
                if data[key] not in result.stdout:
                    raise AssertionError(f"PDF does not contain the original {key} ID")
                report["checks"].append("PDF contains exact " + key + " ID")
        finally:
            pdf.unlink(missing_ok=True)
    if case.group in ("TIME", "PAIR"):
        order = uuid.UUID(report["evidence"]["order"])
        transactions = sql(f"""
            SELECT status, result, amount, currency FROM payment.transactions WHERE order_id='{order}';
        """).splitlines()
        if case.group == "PAIR" or case.data["state"] == "above":
            amount = case.data.get("paid", 1) * 100000
            if transactions != [f"SUCCESS|APPLIED|{amount}|VND"]:
                raise AssertionError("Expected exactly one applied payment for the paid ticket total")
            report["checks"].append("Single transaction applied for the expected amount in VND")
        else:
            if transactions:
                raise AssertionError("Unexpected transaction after rejected payment")
            report["checks"].append("Zero transactions for the blocked order")
        report["evidence"]["transactionCount"] = len(transactions)


@contextmanager
def isolate_notifications(fixture):
    case = fixture.case
    if case.group == "MAIL":
        previous = fixture.api("outsider", "/users/me")
        try:
            yield
        finally:
            profile = {key: previous[key] for key in ("displayName", "preferredLocale")}
            fixture.api("outsider", "/users/me", profile, method="PATCH")
    elif case.id == "QUEUE-VOID":
        try:
            notification("stop")
            yield
        finally:
            notification("start")
    else:
        yield


def execute(case, run, output, report):
    source = workflow(case)
    fixture = RegressionFixture(case)
    accounts = fixture.accounts
    actors = {key: {"email": accounts[key], "password": accounts["password"]}
              for key in ("owner", "staff", "outsider")}
    actors["admin"] = {"email": accounts["adminEmail"], "password": accounts["adminPassword"]}
    data = {"id": case.id, "group": case.group, "data": case.data, "org": fixture.org,
            "accounts": actors, "output": str(output.relative_to(ROOT)), **fixture.prepare()}
    with isolate_notifications(fixture):
        result = run(source, data)
        report.update(result)
        if result.get("failure") or result["errors"] or not result["checks"]:
            raise AssertionError(result.get("failure") or result["errors"] or "Missing assertions")
        if case.group == "MAIL":
            verify_language(fixture, data["event"], report)
    if case.id == "QUEUE-VOID":
        verify_void(fixture, data["events"], report)
    elif case.id == "QUEUE-REMINDER":
        verify_reminder(fixture, data["event"], report)
    verify_artifacts(case, data, report, output)


def save(output, reports):
    summary = {
        "selected": len(reports), "passed": sum(r["status"] == "PASS" for r in reports),
        "failed": sum(r["status"] == "FAIL" for r in reports),
        "checks": sum(r["count"] for r in reports), "cases": reports
    }
    target = output / "results.json"
    temp = target.with_suffix(".tmp")
    temp.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(target)
    with (output / "cases.csv").open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.writer(stream)
        writer.writerow(COLUMNS.values())
        for record in reports:
            row = dict(record)
            for key in ("data", "evidence"):
                row[key] = json.dumps(row[key], ensure_ascii=False)
            writer.writerow(row[key] for key in COLUMNS)
    return summary


def main():
    os.umask(0o077)
    cases = catalogue()
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--list", action="store_true", help="Print selected cases without launching a browser")
    filters = parser.add_mutually_exclusive_group()
    filters.add_argument("--group", action="append", choices=sorted({c.group for c in cases}))
    filters.add_argument("--case", action="append", choices=[c.id for c in cases])
    args = parser.parse_args()
    if args.group:
        cases = [c for c in cases if c.group in args.group]
    if args.case:
        cases = [c for c in cases if c.id in args.case]
    if args.list:
        for case in cases:
            print(json.dumps(asdict(case), ensure_ascii=False))
        return

    require_validation()
    output = ROOT / "output/playwright" / now().strftime("regression-%Y%m%dT%H%M%S%fZ")
    output.mkdir(parents=True)
    print(output.relative_to(ROOT), flush=True)
    reports = [{**asdict(c), "status": "PENDING", "checks": [], "count": 0,
                "duration": 0, "failure": "", "evidence": {}} for c in cases]
    save(output, reports)
    with session() as run:
        for case, report in zip(cases, reports):
            start = time.monotonic()
            try:
                execute(case, run, output, report)
                report["status"] = "PASS"
            except Exception as error:
                report["status"] = "FAIL"
                report["failure"] = f"{type(error).__name__}: {error}"[:700]
            report["duration"] = round(time.monotonic() - start, 2)
            report["count"] = len(report["checks"])
            summary = save(output, reports)
            print(case.id, report["status"], report["count"], report["duration"],
                  report["failure"].split("\n")[0], flush=True)
    print(f"{summary['passed']}/{len(cases)} cases, {summary['checks']} checks")
    if summary["passed"] != len(cases):
        raise SystemExit(1)


if __name__ == "__main__":
    main()

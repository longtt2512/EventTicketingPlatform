#!/usr/bin/env python3
"""Exercise save failure, retry and missing-field recovery with a fresh local draft."""

import json
import os
import uuid
from datetime import timedelta, timezone

from booking_fixture import BookingFixture, ROOT, now
from browser_session import require_validation, session


def main():
    os.umask(0o077)
    require_validation()
    fixture = BookingFixture()
    name = "QA khôi phục bản nháp " + uuid.uuid4().hex[:8]
    event = fixture.draft(name)
    fixture.api("owner", fixture.event_path(event), {
        "name": name, "category": "Workshop", "timezone": "Asia/Ho_Chi_Minh",
        "bannerMediaId": fixture.upload(event), "galleryMediaIds": []
    }, method="PATCH", version=event["version"])
    start = now().astimezone(timezone(timedelta(hours=7))) + timedelta(days=5)
    data = {
        "owner": fixture.accounts["owner"], "password": fixture.accounts["password"],
        "organizationId": fixture.org, "eventId": event["id"],
        "start": start.strftime("%Y-%m-%dT%H:%M"),
        "end": (start + timedelta(hours=2)).strftime("%Y-%m-%dT%H:%M")
    }
    output = ROOT / "output/playwright"
    output.mkdir(parents=True, exist_ok=True)
    with session() as run:
        report = run((ROOT / "scripts/event-authoring-recovery-workflow.js").read_text(), data)
    path = output / "event-authoring-recovery-result.json"
    path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    if report.get("failure") or report["errors"] or not report["passed"]:
        raise SystemExit(f"Authoring recovery failed. Inspect {path}")
    print(f"Authoring recovery: {report['passed']} checks passed.")


if __name__ == "__main__":
    main()

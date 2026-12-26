"""Match messages from the local MailHog instance to the current test only."""

import json
import quopri
import time
import urllib.request
import uuid
from email.header import decode_header, make_header
from urllib.parse import urlencode

from regression_fixtures import sql, until


MESSAGES = {
    "vi": (
        ("Xác nhận đơn hàng", "Đơn hàng của bạn đã được xác nhận."),
        ("Vé điện tử của bạn đã sẵn sàng", "Vé điện tử của bạn đã được phát hành."),
        ("Sắp đến giờ tham dự sự kiện", "Đăng nhập để xem vé và lịch hiện tại."),
        ("Sự kiện đã hủy", "Vé không còn hiệu lực vào cửa."),
    ),
    "en": (
        ("Order confirmation", "Your order has been confirmed."),
        ("Your e-tickets are ready", "Your e-tickets have been issued."),
        ("Your event is coming up", "Sign in to view your tickets and current schedule."),
        ("Event cancelled", "Your tickets are no longer valid for entry."),
    ),
}


def messages(address, event, order):
    query = urlencode({"kind": "to", "query": address, "limit": 1000})
    with urllib.request.urlopen("http://localhost:18025/api/v2/search?" + query, timeout=10) as response:
        items = json.load(response)["items"]
    rows = []
    for item in sorted(items, key=lambda row: row["Created"]):
        part = item["Content"]
        body = quopri.decodestring(part["Body"].encode()).decode("utf-8", errors="replace")
        if event["name"] in body or order in body:
            subject = str(make_header(decode_header(part["Headers"]["Subject"][0])))
            rows.append((subject, body))
    return rows


def verify_language(fixture, event, report):
    locale = fixture.case.data["locale"]
    order = report["evidence"]["order"]
    expected = MESSAGES[locale]

    def read():
        return messages(fixture.accounts["outsider"], event, order)

    until(read, lambda rows: len(rows) >= 3, "confirmation, ticket and reminder", timeout=50)
    fixture.cancel(event)
    rows = until(read, lambda rows: len(rows) >= 4, "cancellation mail")
    if len(rows) != 4 or not rows[-1][0].startswith(expected[-1][0]):
        raise AssertionError("Expected exactly four messages ending with cancellation")
    for prefix, fragment in expected:
        matched = [body for subject, body in rows if subject.startswith(prefix)]
        if len(matched) != 1 or fragment not in matched[0] or event["name"] not in matched[0]:
            raise AssertionError(f"Missing, duplicate or mislocalized message: {prefix}")
        report["checks"].append("Subject, body and event name: " + prefix)
    report["evidence"]["subjects"] = [subject for subject, _ in rows]


def verify_void(fixture, events, report):
    orders = report["evidence"]["orders"]
    if len(orders) != 3 or len(set(orders)) != 3:
        raise AssertionError("Expected three distinct orders")
    for event, order in zip(events, orders):
        query = f"""
            SELECT kind, skipped_at IS NOT NULL, delivered_at IS NOT NULL
            FROM notification.ticket_deliveries WHERE order_id='{uuid.UUID(order)}'
            ORDER BY kind;
        """
        until(lambda: sql(query), lambda status: status == "CANCELLED|f|t\nREADY|t|f",
              "obsolete ready mail skipped and cancellation delivered", timeout=55)
        report["checks"].append("Skipped READY and sent CANCELLED for " + order)
        rows = messages(fixture.accounts["outsider"], event, order)
        ready = tuple(group[1][0] for group in MESSAGES.values())
        cancelled = tuple(group[3][0] for group in MESSAGES.values())
        if (not rows or any(subject.startswith(ready) for subject, _ in rows)
                or not rows[-1][0].startswith(cancelled) or event["name"] not in rows[-1][1]
                or order not in rows[-1][1]):
            raise AssertionError("Expected named cancellation as the last message and no ticket-ready mail")
        report["checks"].append("Mailbox contains named cancellation and no ready message for " + order)
    report["evidence"]["skippedReady"] = len(orders)


def verify_reminder(fixture, event, report):
    query = f"""
        SELECT attempts, skipped_at IS NOT NULL, delivered_at IS NOT NULL,
               clock_timestamp() >= available_at
        FROM notification.operations_deliveries WHERE obligation_key='reminder:{uuid.UUID(event["id"])}';
    """
    expected = "3|t|f|t"
    until(lambda: sql(query), lambda value: value == expected, "obsolete reminder skipped past its due time")
    report["checks"].append("Queued reminder skipped without a delivery or a new attempt")
    # Observe more than two full 2 s mail-worker intervals after the original due time.
    for _ in range(2):
        time.sleep(2.2)
        if sql(query) != expected:
            raise AssertionError("Cancelled reminder was scheduled again")
    report["checks"].append("Attempt counter stable beyond two additional mail cycles")
    order = report["evidence"]["orders"][0]
    rows = messages(fixture.accounts["outsider"], event, order)
    if any(subject.startswith(tuple(group[2][0] for group in MESSAGES.values())) for subject, _ in rows):
        raise AssertionError("Reminder delivered for a cancelled event")
    report["checks"].append("No reminder delivered to the customer")
    report["evidence"].update(attemptsBefore=3, attemptsAfter=3, skipped=True)

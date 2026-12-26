"""Prepare only the synthetic records owned by one generated test case."""

import subprocess
import time
import uuid
from datetime import timedelta

from booking_fixture import BookingFixture, ROOT, now


def until(read, ready, description, timeout=35):
    deadline = time.monotonic() + timeout
    while True:
        value = read()
        if ready(value):
            return value
        if time.monotonic() >= deadline:
            raise AssertionError(f"Timed out waiting for {description}")
        time.sleep(0.35)


def sql(query):
    compose = ROOT / "infra/validation/docker-compose.yml"
    project = compose.read_text().splitlines()[0].removeprefix("name: ").strip()
    command = ["docker", "compose", "-p", project, "-f", str(compose), "exec", "-T", "postgres",
               "psql", "-U", "postgres", "-d", "event_ticketing", "-XAtq", "-v", "ON_ERROR_STOP=1"]
    return subprocess.run(command, input=query, text=True, capture_output=True, cwd=ROOT,
                          timeout=20, check=True).stdout.strip()


def notification(action):
    subprocess.run(["python3", "scripts/run-validation.py", action, "--services", "notification-service"],
                   cwd=ROOT, check=True, capture_output=True, timeout=55)


def expire(order, attempt):
    # Move the clocks of this hold together. The application owns the state transitions.
    order_id, attempt_id = uuid.UUID(order["id"]), uuid.UUID(attempt["id"])
    sql(f"""
        BEGIN;
        UPDATE event_commerce.orders SET expires_at=now()-interval '5 seconds'
        WHERE id='{order_id}' AND status='PENDING_PAYMENT';
        UPDATE event_commerce.inventory_allocations SET expires_at=now()-interval '5 seconds'
        WHERE id='{order_id}' AND state='ACTIVE';
        UPDATE payment.attempts SET expires_at=now()-interval '5 seconds'
        WHERE id='{attempt_id}' AND order_id='{order_id}' AND status='PENDING';
        COMMIT;
    """)


class RegressionFixture(BookingFixture):
    def __init__(self, case):
        super().__init__()
        self.case = case
        self.name = "QA " + case.id + " " + uuid.uuid4().hex[:10]

    def hold(self, event, *, buyer="outsider", free=False, quantity=1):
        quote = self.api(buyer, f"/events/{event['id']}/booking")
        ticket = next(t for t in event["ticketTypes"] if (t["price"] == 0) == free)
        return self.api(buyer, "/orders/reservations", {
            "eventId": event["id"], "selectionVersion": quote["selectionVersion"],
            "termsAccepted": True, "lines": [{"ticketTypeId": ticket["id"], "quantity": quantity}]
        }, keyed=True)

    def attempt(self, order, scenario=None):
        attempt = self.api("outsider", f"/orders/{order['id']}/payment-attempts", {}, keyed=True)
        if scenario:
            self.api("admin", f"/local-payments/{attempt['id']}/scenario", {"scenario": scenario})
        return attempt

    def purchase(self, event, *, free=False, quantity=1):
        order = self.hold(event, free=free, quantity=quantity)
        if free:
            self.api("outsider", f"/orders/{order['id']}/confirm-free", {}, keyed=True)
        else:
            self.attempt(order, "SUCCESS")
        tickets = until(lambda: self.api("outsider", f"/tickets?orderId={order['id']}")["data"],
                        lambda rows: len(rows) == quantity, "all issued tickets")
        return order, tickets

    def pause(self, event):
        ticket = event["ticketTypes"][0]
        return self.api("owner", self.event_path(event) + f"/ticket-types/{ticket['id']}/pause",
                        {}, version=ticket["version"])

    def cancel(self, event):
        current = self.api("owner", self.event_path(event))
        return self.api("owner", self.event_path(event) + "/cancel",
                        {"reason": "Hủy sự kiện kiểm thử trạng thái vé."}, version=current["version"])

    def pdf_sample(self, event, sample):
        # Use real generated UUIDs. Reject a missing partition instead of counting a random PDF.
        for _ in range(50):
            order, tickets = self.purchase(event, free=True, quantity=4)
            for ticket in tickets:
                has_ff = "ff" in order["id"] or "ff" in ticket["id"]
                if has_ff == (sample == "ff"):
                    return {"order": order["id"], "ticket": ticket["id"]}
        raise AssertionError("No ticket with the required UUID pattern in the fixture stock")

    def refund_case(self, event):
        order = self.hold(event)
        self.attempt(order, "WRONG_AMOUNT")
        rows = until(lambda: self.api("outsider", f"/orders/{order['id']}/payment-status")["exceptions"],
                     lambda results: len(results) == 1, "amount mismatch exception")
        case_id = rows[0]["id"]
        self.api("admin", f"/admin/payment-exceptions/{case_id}/review",
                 {"reason": "Kiểm tra chứng từ hoàn tiền của đơn thử nghiệm"})
        return case_id

    def terminal_order(self, event, unknown=False):
        order = self.hold(event)
        attempt = self.attempt(order, "UNKNOWN" if unknown else None)
        expire(order, attempt)
        until(lambda: self.api("outsider", f"/orders/{order['id']}"),
              lambda item: item["status"] == "EXPIRED", "expired order")
        self.api("admin", "/admin/payments/reconciliation-runs", {})
        if not unknown:
            until(lambda: self.api("outsider", f"/orders/{order['id']}"),
                  lambda item: item["paymentStatus"] == "EXPIRED", "closed payment claim")
        return {"order": order["id"], "attempt": attempt["id"]}

    def batch(self, event, state):
        paid, _ = self.purchase(event)
        data = self.terminal_order(event, unknown=state == "unknown")
        event_id = uuid.UUID(event["id"])
        sql(f"""
           UPDATE event_commerce.events SET start_at=now()-interval '2 hours', end_at=now()-interval '1 hour'
           WHERE id='{event_id}' AND name LIKE 'QA BATCH-%' AND status='PUBLISHED';
        """)
        until(lambda: self.api("owner", self.event_path(event)),
              lambda row: row["status"] == "COMPLETED", "event completion")
        path = f"/organizations/{self.org}/settlements"
        until(lambda: self.api("owner", path + "/eligibility/" + str(event_id)),
              lambda view: view["eligible"] or (state == "unknown" and "PAYMENT_UNKNOWN" in view["reasons"]),
              "settlement eligibility after gateway reconciliation")
        if state == "settled":
            batch = self.api("owner", path, {"eventId": str(event_id)}, keyed=True)
            admin_path = "/admin/settlements/" + batch["id"]
            processing = self.api("admin", admin_path + "/process",
                                  {"reason": "Kiểm tra đối soát trong thử nghiệm local"}, version=batch["version"])
            settled = self.api("admin", admin_path + "/settle", {
                "kind": "PAID", "amountVnd": processing["snapshot"]["netVnd"],
                "reference": "MOCK-SETTLEMENT-" + batch["id"], "occurredAt": now().isoformat(),
                "evidence": "Bằng chứng chi trả giả lập cho sự kiện thử nghiệm."
            }, version=processing["version"])
            if settled["status"] != "SETTLED":
                raise AssertionError("The synthetic settlement has not completed")
            data["batch"] = batch["id"]
        return {**data, "paidOrder": paid["id"]}

    def await_projection(self, event, order=None):
        # A report snapshot is immutable. Wait for the source version first so
        # the browser assesses the intended fixture, even during a backfill.
        event_id = uuid.UUID(event["id"])
        version = int(self.api("owner", self.event_path(event))["version"])
        query = f"""
            SELECT count(*) FROM discovery.report_entities
            WHERE kind='EVENT' AND id='{event_id}' AND (payload->>'version')::bigint >= {version}
        """
        if order:
            query += f"""
                AND EXISTS (SELECT 1 FROM discovery.report_entities WHERE kind='ORDER'
                            AND id='{uuid.UUID(order)}' AND payload->>'status'='CONFIRMED')
            """
        until(lambda: sql(query), lambda count: count == "1", "report source projection")

    def queued_reminder(self):
        event = self.publish(self.name, paid=0, free=1)
        order, tickets = self.purchase(event, free=True)
        order_id = uuid.UUID(order["id"])
        event_id = uuid.UUID(event["id"])
        # Recreate a deferred reminder for just this customer. The application
        # decides whether the pending row can still be delivered after cancellation.
        queued = sql(f"""
            INSERT INTO notification.operations_deliveries
              (obligation_key, user_id, payload, attempts, available_at)
            SELECT 'reminder:' || e.id, o.customer_id,
                   jsonb_build_object('kind','REMINDER','eventId',e.id,'userId',o.customer_id,
                                      'name',e.name,'startAt',e.start_at),
                   3, clock_timestamp() + interval '8 seconds'
            FROM event_commerce.events e JOIN event_commerce.orders o ON o.event_id = e.id
            WHERE o.id='{order_id}' AND e.id='{event_id}' AND o.status='CONFIRMED'
            RETURNING attempts;
        """)
        if queued != "3":
            raise AssertionError("Expected one delayed reminder before cancellation")
        return {"event": event, "order": order["id"], "ticket": tickets[0]["id"]}

    def prepare(self):
        group, args = self.case.group, self.case.data
        if group == "QUEUE" and self.case.id == "QUEUE-VOID":
            return {"events": [self.publish(f"{self.name} {i}", paid=0, free=1) for i in range(3)]}
        if group == "TIME" and args["state"] != "cancelled":
            return {"event": self.publish(self.name, starts_in=timedelta(seconds=16),
                                           duration=timedelta(seconds=5))}
        if group == "MAIL":
            return {"event": self.publish(self.name, paid=0, starts_in=timedelta(hours=1))}
        if group == "PDF":
            event = self.publish(self.name, paid=0, free=200)
            return self.pdf_sample(event, args["sample"])
        if group == "RETRY":
            return {}
        if group == "QUEUE":
            return self.queued_reminder()
        event = self.publish(self.name, paid=args.get("quota", 30), second=args.get("second"),
                             free=30 if group in ("PAIR", "TERMS") else 0)
        data = {"event": event}
        if group == "START":
            data["orders"] = []
            for index in range(args["buyers"]):
                actor = ("owner", "staff", "outsider")[index % 3]
                data["orders"].append({"buyer": actor, "id": self.hold(event, buyer=actor)["id"]})
        if group == "DRAFT":
            data["cases"] = [self.refund_case(event), self.refund_case(event)]
        if group == "CSV":
            paid, _ = self.purchase(event)
            data.update(order=paid["id"], empty=self.publish(self.name + " B", free=0))
            self.await_projection(event, paid["id"])
            self.await_projection(data["empty"])
        if group == "BATCH":
            data.update(self.batch(event, args["state"]))
        if group == "END":
            data.update(self.terminal_order(event))
        if group in ("STOCK", "END"):
            if args["state"] == "paused":
                self.pause(event)
            elif args["state"] == "cancelled":
                self.cancel(event)
        if group == "STOCK":
            self.await_projection(event)
        return data

#!/usr/bin/env python3
"""Create a fresh Phase 3 or Phase 6 event using the local application APIs."""
import argparse
import json
from datetime import datetime

from booking_fixture import BookingFixture, RUNTIME


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--phase6", action="store_true",
                        help="Create two paid units for the mixed-order/final-seat acceptance race")
    args = parser.parse_args()
    fixture = BookingFixture()
    name = "Workshop đặt vé local " + datetime.now().strftime("%Y%m%d%H%M%S")
    event = fixture.publish(name, paid=2 if args.phase6 else 70)
    data = {
        **fixture.accounts, "phase3Event": event["id"], "phase3Org": fixture.org, "phase3Name": name,
        "paidTicket": next(t["id"] for t in event["ticketTypes"] if t["price"] > 0),
        "freeTicket": next(t["id"] for t in event["ticketTypes"] if t["price"] == 0)
    }
    path = RUNTIME / ("phase6-fixtures.json" if args.phase6 else "phase3-fixtures.json")
    path.touch(mode=0o600)
    path.chmod(0o600)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2))
    print("Created a synthetic event for the local booking workflow.")


if __name__ == "__main__":
    main()

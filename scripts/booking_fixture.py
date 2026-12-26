"""Synthetic booking data for the repository's isolated local browser tests."""

import hashlib
import json
import struct
import urllib.request
import uuid
import zlib
from datetime import datetime, timedelta, timezone
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
RUNTIME = ROOT / ".runtime/phase1"
BASE = "http://localhost:18080/api/v1"


def now():
    return datetime.now(timezone.utc)


@lru_cache(maxsize=1)
def banner():
    """A small, deterministic PNG generated entirely in memory."""
    def chunk(kind, data):
        return (struct.pack("!I", len(data)) + kind + data
                + struct.pack("!I", zlib.crc32(kind + data) & 0xffffffff))

    width, height = 640, 360
    rows = b"".join(
        b"\x00" + b"".join(bytes((67 + (x // 20) % 35, 56 + (y // 10) % 55, 160 + (x + y) % 70))
                          for x in range(width))
        for y in range(height)
    )
    header = struct.pack("!2I5B", width, height, 8, 2, 0, 0, 0)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", header) + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b"")


class BookingFixture:
    def __init__(self):
        self.accounts = json.loads((RUNTIME / "browser-fixtures.json").read_text())
        self.tokens = {}
        for actor in ("owner", "admin"):
            self.login(actor)
        orgs = self.api("owner", "/organizations")
        self.org = next(o["id"] for o in orgs if o["name"].startswith(self.accounts["orgName"]))

    def login(self, actor):
        email = self.accounts["adminEmail" if actor == "admin" else actor]
        password = self.accounts["adminPassword" if actor == "admin" else "password"]
        if not email.endswith("@example.test"):
            raise ValueError("Use the synthetic Phase 1 accounts on the validation stack.")
        data = self.api(None, "/auth/login", {"email": email, "password": password})
        self.tokens[actor] = data["accessToken"]

    def api(self, actor, path, body=None, *, method=None, version=None, keyed=False):
        headers = {"Content-Type": "application/json"}
        if actor:
            if actor not in self.tokens:
                self.login(actor)
            headers["Authorization"] = "Bearer " + self.tokens[actor]
        if version is not None:
            headers["If-Match"] = str(version)
        if keyed:
            headers["Idempotency-Key"] = str(uuid.uuid4())
        data = json.dumps(body).encode() if body is not None else None
        request = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
        with urllib.request.urlopen(request, timeout=15) as response:
            raw = response.read()
            return json.loads(raw) if raw else None

    def event_path(self, event):
        return f"/organizations/{self.org}/events/{event['id']}"

    def draft(self, name):
        created = self.api("owner", f"/organizations/{self.org}/events", {"name": name})
        return self.api("owner", self.event_path(created))

    def upload(self, event):
        png = banner()
        intent = self.api("owner", "/media/uploads", {
            "organizationId": self.org, "eventId": event["id"], "kind": "BANNER",
            "contentType": "image/png", "byteSize": len(png), "sha256": hashlib.sha256(png).hexdigest()
        })
        if urlparse(intent["uploadUrl"]).hostname not in ("localhost", "127.0.0.1"):
            raise ValueError("Expected a local validation storage endpoint")
        request = urllib.request.Request(intent["uploadUrl"], data=png, method="PUT",
                                         headers={"Content-Type": "image/png"})
        with urllib.request.urlopen(request, timeout=15) as response:
            if response.status != 200:
                raise RuntimeError(f"Fixture upload failed with HTTP {response.status}")
        media = self.api("owner", f"/media/uploads/{intent['id']}/complete", {})
        return media["mediaId"]

    def publish(self, name, *, paid=70, free=30, starts_in=timedelta(days=20),
                duration=timedelta(hours=3), second=None):
        event = self.draft(name)
        path = self.event_path(event)
        media_id = self.upload(event)
        current = now()
        start = current + starts_in
        sale_start = current - timedelta(days=1)
        sale_end = start - min(timedelta(hours=1), starts_in / 2)
        if second is not None:
            sale_start = sale_start.replace(second=second, microsecond=0)
            sale_end = sale_end.replace(second=second, microsecond=0)
        event = self.api("owner", path, {
            "name": name, "category": "Workshop",
            "description": "Sự kiện tổng hợp để kiểm chứng chọn vé, đơn hàng và thanh toán mô phỏng. Dữ liệu local, không thu tiền thật.",
            "venueName": "Không gian thử nghiệm", "venueAddress": "123 Phố Thử Nghiệm",
            "city": "Hà Nội", "timezone": "Asia/Ho_Chi_Minh", "startAt": start.isoformat(),
            "endAt": (start + duration).isoformat(), "capacity": max(100, paid + free),
            "terms": "Đọc kỹ thông tin đơn. Thanh toán chỉ được mô phỏng ở local.",
            "bannerMediaId": media_id, "galleryMediaIds": []
        }, method="PATCH", version=event["version"])
        for title, price, quota in [("Vé tiêu chuẩn", 100000, paid), ("Vé cộng đồng", 0, free)]:
            if not quota:
                continue
            event = self.api("owner", path + "/ticket-types", {
                "name": title, "description": "Hạng vé kiểm chứng local", "price": price, "quota": quota,
                "saleStart": sale_start.isoformat(), "saleEnd": sale_end.isoformat(), "maxPerOrder": min(4, quota)
            }, version=event["version"])
        event = self.api("owner", path + "/submit", {}, version=event["version"])
        event = self.api("admin", f"/admin/events/{event['id']}/approve",
                         {"reason": "Duyệt sự kiện kiểm chứng local"}, version=event["version"])
        return self.api("owner", path + "/publish", {}, version=event["version"])

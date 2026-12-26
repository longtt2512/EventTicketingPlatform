"""Generate stable, reproducible cases for the local Playwright runner."""

from dataclasses import dataclass
from itertools import combinations, product


@dataclass(frozen=True)
class Case:
    id: str
    technique: str
    reference: str
    steps: str
    expected: str
    data: dict

    @property
    def group(self):
        return self.id.split("-")[0]


CHECKOUT_FACTORS = {
    "width": (320, 768, 1440),
    "method": ("QR", "CARD"),
    "paid": (1, 4),
    "free": (0, 1),
    "reload": (False, True),
}


def pairs(row):
    return set(combinations(row.items(), 2))


def pairwise(factors):
    """Cover every pair of factor values, breaking ties in declared order."""
    candidates = [dict(zip(factors, values)) for values in product(*factors.values())]
    uncovered = set().union(*(pairs(row) for row in candidates))
    while uncovered:
        selected = max(candidates, key=lambda row: len(pairs(row) & uncovered))
        yield selected
        uncovered -= pairs(selected)
        candidates.remove(selected)


def generate():
    for number, quantity in enumerate((-1, 0, 1, 2, 3, 4, 5, 1.5), 1):
        valid = isinstance(quantity, int) and 1 <= quantity <= 4
        yield Case(f"QTY-{number:02}", "Giá trị biên" if quantity != 1.5 else "Phân vùng tương đương",
                   "INV-R01, INV-R02, ORD-R01", f"Nhập {quantity} vé giá 100000 VND, giới hạn 4. Đồng ý điều khoản và đặt.",
                   f"Giữ đúng {quantity} vé, tổng {quantity * 100000} VND." if valid
                   else "Báo lỗi tại biểu mẫu, không gửi yêu cầu giữ vé.",
                   {"quantity": quantity, "valid": valid})

    for basket, accept in product(("free", "paid", "mixed"), (False, True)):
        outcome = {"free": "Xác nhận miễn phí và cấp vé, không có giao dịch.",
                   "paid": "Giữ một vé trả phí, tổng 100000 VND.",
                   "mixed": "Giữ cả hai hạng, chỉ tính 100000 VND."}
        yield Case(f"TERMS-{basket.upper()}-{int(accept)}", "Bảng quyết định", "ORD-R02, ORD-R07, T16, T17",
                   "Chọn một vé mỗi hạng trong giỏ. Đặt với trạng thái đồng ý điều khoản đã cho.",
                   outcome[basket] if accept else "Yêu cầu đồng ý điều khoản, không tạo đơn.",
                   {"basket": basket, "accept": accept})

    for number, row in enumerate(pairwise(CHECKOUT_FACTORS), 1):
        yield Case(f"PAIR-{number:02}", "Tổ hợp từng cặp", "T12, T17, PAY-R06, UX-22",
                   "Mở trang theo chiều rộng đã chọn, đặt vé, trả tiền, tải lại theo dữ liệu và kiểm tra vé.",
                   f"Một lần trả {row['paid'] * 100000} VND, nhận {row['paid'] + row['free']} vé. "
                   "Giữ nguyên hạn, ví vé hiển thị đủ và đúng mã. Trang vừa chiều rộng màn hình.", row)

    card_partitions = (
        ("empty", "Để trống", "INVALID"),
        ("short", "Nhập 15 chữ số", "INVALID"),
        ("long", "Nhập 17 chữ số", "INVALID"),
        ("letter", "Nhập 15 chữ số kèm một chữ cái", "INVALID"),
        ("unknown", "Nhập 16 chữ số của thẻ ngoài danh sách", "CARD_NOT_SUPPORTED"),
        ("declined", "Nhập thẻ mẫu thiếu số dư", "INSUFFICIENT_FUNDS"),
        ("spaced", "Nhập thẻ hợp lệ gồm 16 chữ số, cách mỗi nhóm 4 số bằng dấu cách", "SUCCESS"),
    )
    for kind, action, outcome in card_partitions:
        result = {"INVALID": "Hiện lỗi 16 chữ số và không gửi thẻ.",
                  "SUCCESS": "Xác nhận đơn, thẻ có khoảng trắng hợp lệ và chỉ hiển thị bốn số cuối.",
                  "CARD_NOT_SUPPORTED": "Từ chối thẻ ngoài danh sách, giữ hạn để thử lại.",
                  "INSUFFICIENT_FUNDS": "Báo thiếu số dư và cho thử lại trong cùng hạn."}
        yield Case(f"CARD-{kind.upper()}", "Giá trị biên" if kind in ("short", "long", "spaced")
                   else "Phân vùng tương đương", "ADR 0004, PAY-R05", f"Chọn thanh toán qua thẻ. {action} rồi xác nhận.",
                   result[outcome], {"sample": kind, "outcome": outcome})

    timing = {
        "above": "khi còn 7 giây",
        "at": "khi còn 6 giây, bằng ngưỡng tối thiểu",
        "below": "khi còn 5 giây",
        "started": "sau khi sự kiện bắt đầu",
        "ended": "sau khi sự kiện kết thúc",
        "cancelled": "sau khi nhà tổ chức hủy sự kiện",
    }
    for method, state in product(("QR", "CARD"), timing):
        yield Case(f"TIME-{method}-{state.upper()}", "Giá trị biên" if state in ("above", "at", "below")
                   else "Bảng quyết định", "BUG-01, EVT-R07, ORD-R09",
                   f"Mở trang trước hạn. Kiểm tra {method} {timing[state]}. Làm tròn lên theo giây như giao diện.",
                   "Đơn còn đủ thời gian, một giao dịch được áp dụng và đúng một vé."
                   if state == "above" else "Chặn phương thức, HTTP 409, không thu tiền và không cấp vé.",
                   {"method": method, "state": state})

    for buyers in (1, 6, 10):
        yield Case(f"START-{buyers:02}", "Đồng thời", "BUG-03, PAY-R01",
                   "Đồng bộ các trình duyệt tại POST tạo phiên thanh toán rồi thả cùng lúc.",
                   f"{buyers} đơn đều vào chọn phương thức, mỗi đơn đúng một phiên.", {"buyers": buyers})

    for quota, reload in product((1, 3), (False, True)):
        yield Case(f"LOST-{quota}-{int(reload)}", "Mô phỏng mất phản hồi", "BUG-04, T11, T12",
                   "Ngắt phản hồi giữ vé sau HTTP 200, xem hạng hiện tại hoặc tải lại rồi thử lại.",
                   "Trở về đúng đơn, cùng hạn giữ và khóa yêu cầu. Tồn kho chỉ giảm một vé.",
                   {"quota": quota, "reload": reload})

    for state in ("open", "paused", "cancelled"):
        yield Case(f"END-{state.upper()}", "Chuyển trạng thái", "BUG-05, ORD-R06, T13",
                   "Mở đơn hết hạn ở trang chi tiết, kết quả và đường dẫn thanh toán cũ.",
                   "Không thể trả tiếp. " + ("Có thể đặt lại." if state == "open" else "Ẩn đặt lại."),
                   {"state": state})

    for second in (0, 1, 23, 59):
        yield Case(f"EDIT-{second:02}", "Giá trị biên", "BUG-06, INV-R02, ADR 0007",
                   f"Đặt giây mở và đóng bán là {second:02}. Đổi giá thành 200000 VND rồi giảm hạn mức từ 30 còn 10.",
                   "Lưu được giá và số lượng. Cả hai mốc thời gian giữ nguyên đến từng giây.",
                   {"second": second})

    for sample in ("plain", "ff"):
        yield Case(f"PDF-{sample.upper()}", "Phân vùng tương đương", "BUG-07, T26",
                   "Tải PDF từ chi tiết vé đã phát hành, trích văn bản với pdftotext.",
                   "Mã đơn và mã vé trùng từng ký tự với bản ghi gốc.", {"sample": sample})

    for reverse, fail in product((False, True), repeat=2):
        yield Case(f"DRAFT-{int(reverse)}-{int(fail)}", "Đảo thứ tự phản hồi", "BUG-08, T33",
                   "Giữ phản hồi đầu, mở hồ sơ khác và nhập mã cùng bằng chứng, sau đó trả phản hồi cũ.",
                   "Hồ sơ chọn sau và cả hai giá trị nháp được giữ. Lỗi cũ không ghi đè hồ sơ mới.",
                   {"reverse": reverse, "fail": fail})

    for state in ("unused", "unknown", "settled"):
        yield Case(f"BATCH-{state.upper()}", "Chuyển trạng thái", "BUG-02, BUG-09, T35, T36, T38",
                   "Kết thúc sự kiện có một đơn 100000 VND, phí 5% và một đơn hết hạn. Kiểm tra đối soát.",
                   {"unused": "Phiên bỏ dở hết hạn. Tạo một đợt 95000 VND và chặn yêu cầu trùng.",
                    "unknown": "Phiên chưa rõ vẫn chờ xác minh và chặn đối soát.",
                    "settled": "Đợt đã hoàn tất chặn yêu cầu mới và mở đúng mã đợt cũ."}[state],
                   {"state": state})

    for failures in (1, 2):
        yield Case(f"RETRY-{failures}", "Mô phỏng mất kết nối", "BUG-10",
                   "Ngắt tải danh sách sự kiện, bấm Thử lại sau từng lỗi.",
                   "Số yêu cầu đúng, danh sách khớp dữ liệu khi tải lại toàn trang.",
                   {"failures": failures})

    for portal, loading in product(("org", "admin"), (False, True)):
        yield Case(f"CSV-{portal.upper()}-{int(loading)}", "Đảo thứ tự phản hồi", "BUG-11, T40",
                   "Xuất A, đổi sang B và trả CSV khi B đang tải hoặc đã sẵn sàng.",
                   "Tên tệp, mã snapshot, mã đơn và từng byte đều thuộc A.",
                   {"portal": portal, "loading": loading})

    for state in ("open", "paused", "cancelled"):
        yield Case(f"STOCK-{state.upper()}", "Bảng quyết định", "BUG-12, INV-R03",
                   "Đối chiếu báo cáo nhà tổ chức với trang đặt vé của cùng sự kiện.",
                   "Còn bán 30 vé." if state == "open" else "Còn bán 0 vé và chặn đặt vé.",
                   {"state": state})

    for locale in ("vi", "en"):
        yield Case(f"MAIL-{locale.upper()}", "Phân vùng tương đương", "BUG-15, BUG-16",
                   "Lưu ngôn ngữ, tải lại hồ sơ, mua vé miễn phí, nhận nhắc lịch rồi hủy sự kiện.",
                   "Cả bốn loại thư đúng ngôn ngữ và tên sự kiện, thư hủy đến cuối.",
                   {"locale": locale})

    yield Case("QUEUE-VOID", "Chuyển trạng thái", "BUG-13, BUG-15, T32",
               "Tạm dừng dịch vụ thông báo, phát hành và hủy vé của ba đơn trước khi khởi động lại.",
               "Ba vé vô hiệu. Ba thư sẵn sàng được bỏ qua. Thư cuối ghi đúng tên sự kiện bị hủy.", {})
    yield Case("QUEUE-REMINDER", "Chuyển trạng thái", "BUG-14, T41",
               "Hủy sự kiện có một lời nhắc đã thử 3 lần. Theo dõi qua hạn gửi và hai chu kỳ tiếp theo.",
               "Lời nhắc chuyển sang đã bỏ qua. Số lần thử đứng yên, hộp thư không có lời nhắc.", {})

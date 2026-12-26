# Thiết kế ca kiểm thử hồi quy cho 16 lỗi d79f468

Bộ sinh tạo 75 ca độc lập thuộc 17 nhóm. Mỗi ca có mã cố định, kỹ thuật, tham chiếu, dữ liệu, thao tác và kết quả mong đợi. Bộ chạy ghi thêm trạng thái, số phép kiểm tra đạt, thời gian, dữ liệu quan sát và lỗi vào `cases.csv` và `results.json`.

Quy tắc nghiệp vụ lấy từ [BRS](../02-business-rules.md), [chiến lược kiểm thử](../08-test-strategy.md), [quyết định về thanh toán](../decisions/0004-configurable-checkout-methods.md) và [16 lỗi đã sửa](../plans/completed/2026-12-22-d79f468-regressions.md).

## Kết quả ngày 22/12/2026

| Phạm vi | Kết quả |
| --- | ---: |
| 75 ca sinh mới trên Playwright | 75/75 ca, 582 phép kiểm tra đạt |
| 14 luồng Playwright có sẵn | 2.037 phép kiểm tra đạt |
| API đối chiếu giao dịch chưa ánh xạ | 4/4 |
| Backend Gradle | 207/207 |
| Frontend Angular | 181/181 |
| Build giao diện | 4/4 |

Bộ thanh toán gồm 79 phép kiểm tra, trong đó có 11 phép kiểm tra giao diện và chế độ giảm chuyển động. Cảnh báo build liên quan tới kích thước gói JavaScript ban đầu và ba tệp SCSS. Mỗi bộ chỉ được tính một lần.

Báo cáo cục bộ nằm tại `output/playwright/2026-12-22-d79f468/report.html`. Tệp ZIP cùng tên thư mục chứa báo cáo, danh sách CSV, ba tệp JSON và 32 ảnh. Các ca chạy bằng trình duyệt headless, thanh toán mô phỏng và MailHog. Luồng soát vé đọc mã QR do ứng dụng cấp qua camera mô phỏng.

## Cách sinh dữ liệu

| Kỹ thuật | Số ca | Cách chọn dữ liệu |
| --- | ---: | --- |
| Phân tích giá trị biên | 20 | Số lượng nguyên quanh khoảng 1–4, độ dài thẻ 15–17, thời gian còn lại hiển thị 5–7 giây, mốc giây 00, 01, 23, 59 khi lưu hạng vé |
| Phân vùng tương đương | 9 | Số vé lẻ, thẻ trống, sai ký tự, chưa hỗ trợ hoặc thiếu số dư, mã PDF có hoặc thiếu chuỗi `ff`, ngôn ngữ Việt và Anh |
| Bảng quyết định | 15 | Ba loại giỏ × hai trạng thái đồng ý, hai phương thức × ba trạng thái sự kiện, ba trạng thái mở bán |
| Chuyển trạng thái | 8 | Đơn hết hạn, đối soát, vé bị vô hiệu, lời nhắc chờ gửi |
| Tổ hợp từng cặp (pairwise) | 6 | Mọi cặp giá trị của năm biến trong luồng mua vé |
| Đảo thứ tự phản hồi | 8 | Đổi hồ sơ hoàn tiền khi phản hồi cũ tới muộn hoặc lỗi, đổi bộ lọc trong lúc xuất CSV ở hai cổng |
| Mô phỏng mất phản hồi | 4 | Hạn mức 1 hoặc 3, tải lại trang hoặc xem hạng hiện tại sau khi máy chủ giữ vé thành công |
| Đồng thời | 3 | Đồng bộ 1, 6 và 10 ngữ cảnh trình duyệt tại yêu cầu bắt đầu thanh toán |
| Mô phỏng mất kết nối | 2 | Ngắt yêu cầu tải danh sách đối soát một hoặc hai lần liên tiếp |

Năm biến pairwise gồm chiều rộng 320, 768, 1440 px, phương thức QR hoặc thẻ, 1 hoặc 4 vé trả phí, 0 hoặc 1 vé miễn phí và có hoặc bỏ qua tải lại. Có 48 tổ hợp đầy đủ. Mỗi bước chọn tổ hợp phủ nhiều cặp còn thiếu nhất, ưu tiên thứ tự khai báo nếu hòa. Sáu ca phủ 48/48 cặp giá trị thuộc 10 cặp biến. Bộ chạy tính lại từng tích Descartes hai biến để phát hiện thiếu cặp trước khi mở trình duyệt.

## Đối chiếu với báo cáo lỗi

| Mã lỗi | Nhóm ca | Điều kiện được kiểm chứng |
| --- | --- | --- |
| 01 | TIME | So giờ máy chủ với hạn, chọn QR hoặc thẻ trước và sau ngưỡng, kiểm tra phương thức, giao dịch và vé |
| 02, 09 | BATCH | Phiên bỏ dở hết hạn, phiên chưa rõ chặn đối soát, đợt đã tạo hoặc đã trả mở đúng mã |
| 03 | START | Mỗi đơn nhận một phiên và hiển thị trang chọn phương thức |
| 04 | LOST | Gửi lại cùng nội dung và khóa, khớp mã đơn, hạn giữ và số vé còn lại |
| 05 | END | Chi tiết đơn, kết quả và đường dẫn thanh toán cũ đều phản ánh trạng thái hết hạn |
| 06 | EDIT | Hai lần cập nhật giá và hạn mức giữ nguyên giây bắt đầu, kết thúc bán |
| 07 | PDF | Trích văn bản bằng Poppler và so toàn bộ mã đơn, mã vé |
| 08 | DRAFT | Phản hồi hồ sơ trước về muộn vẫn giữ nguyên mã tham chiếu và bằng chứng ở hồ sơ sau |
| 10 | RETRY | Thử lại tải đúng danh sách sự kiện, theo dõi số lần gọi API |
| 11 | CSV | So tên tệp, mã snapshot, mã đơn và từng byte tải xuống khi đã đổi bộ lọc |
| 12 | STOCK | Đối chiếu số vé còn bán ở báo cáo, phản hồi đặt vé và khả năng chọn số lượng |
| 13, 15 | QUEUE-VOID | Tạm dừng dịch vụ thông báo, cấp và hủy ba vé, kiểm tra hàng đợi và thư thực nhận sau khi chạy lại |
| 14 | QUEUE-REMINDER | Tạo một lời nhắc hoãn gửi đã thử ba lần, hủy qua giao diện và quan sát thêm hai chu kỳ sau hạn gửi |
| 15, 16 | MAIL | Xác nhận đơn, vé sẵn sàng, nhắc lịch và hủy sự kiện có đúng tên, tiêu đề và nội dung theo ngôn ngữ đã lưu |

Các nhóm QTY, TERMS, CARD và PAIR bổ sung trường hợp hợp lệ, bị từ chối và khôi phục trong luồng đặt vé. Các mã T và UX trong danh mục dẫn đến các mục tương ứng của chiến lược kiểm thử.

## Chạy lại

Chạy từ thư mục gốc với Python 3.10+, Docker Compose, Playwright CLI, Chrome và `pdftotext` của Poppler. Dùng [môi trường validation](../local-development.md) có đủ 10 dịch vụ và 4 giao diện, dữ liệu tổng hợp của Phase 1 và cấu hình thanh toán mặc định. Biến `PWCLI` có thể chỉ tới trình bao Playwright CLI của hai bộ chạy mới.

```sh
python3 scripts/run-regression-browser.py --list
python3 scripts/run-regression-browser.py --case LOST-1-1
python3 scripts/run-regression-browser.py --group TIME --group PAIR
python3 scripts/run-regression-browser.py
```

Để kiểm tra đầy đủ từ một môi trường validation mới đã khởi động, chạy tuần tự các lệnh sau. Phase 1 tạo tài khoản và tổ chức. Các bước sau dùng lại tài khoản này và tự tạo dữ liệu riêng.

```sh
set -e
python3 scripts/run-phase1-browser.py
python3 scripts/run-phase2-browser.py
python3 scripts/prepare-phase3-fixture.py
python3 scripts/run-phase3-browser.py
python3 scripts/prepare-phase3-edge-fixture.py
python3 scripts/run-phase3-edge-browser.py
python3 scripts/run-phase4-browser.py
python3 scripts/run-payment-methods-browser.py
python3 scripts/run-phase5-browser.py
python3 scripts/verify-phase5-unmapped.py
python3 scripts/run-phase6-browser.py
for suite in ui-review mockup-ui portal-remediation portal-review ui-polish event-authoring-recovery
do
  python3 "scripts/run-$suite-browser.py"
done
python3 scripts/run-regression-browser.py
```

Mỗi lần chạy bộ ca mới ghi vào một thư mục riêng dưới `output/playwright/regression-*`. Bộ chạy trả mã lỗi khi có ca thất bại. Khi chạy đủ bộ, dành riêng môi trường cho lượt kiểm thử vì một ca tạm dừng rồi khởi động lại dịch vụ thông báo và hai ca đổi rồi phục hồi ngôn ngữ tài khoản thử nghiệm. Các ca hết hạn rút ngắn thời gian chờ trên đúng bản ghi tổng hợp. Các ca TIME đo bằng đồng hồ máy chủ và làm tròn lên theo giây như giao diện.

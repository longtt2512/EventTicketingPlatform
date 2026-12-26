# Event Ticketing Platform

Nền tảng quản lý sự kiện và bán vé với bốn giao diện dành cho khách mua vé,
ban tổ chức, quản trị viên và nhân viên soát vé.

[Sơ đồ kiến trúc, luồng nghiệp vụ và mô hình dữ liệu (HTML)](docs/technical-system-assets/architecture.html)

## Chạy trên máy cá nhân

Cài JDK 21, Node.js 20 kèm npm, Python 3, GNU Make và Docker với Compose v2.
Trên macOS hoặc Linux, bật Docker rồi chạy lệnh sau từ thư mục gốc của dự án.

```sh
make dev
```

Lệnh này khởi động PostgreSQL, Kafka, Redis, MinIO và MailHog, cài các gói npm
khi cần, rồi build 10 service Spring Boot và 4 ứng dụng Angular. Khi các service
đã sẵn sàng, terminal hiển thị các địa chỉ truy cập. Ứng dụng tiếp tục chạy
ngầm sau khi lệnh kết thúc.

| Giao diện | Địa chỉ |
| --- | --- |
| Khách mua vé (Customer) | [localhost:14200](http://localhost:14200/) |
| Ban tổ chức (Organizer) | [localhost:14200/org/](http://localhost:14200/org/) |
| Quản trị viên (Admin) | [localhost:14200/admin/](http://localhost:14200/admin/) |
| Nhân viên soát vé (Staff) | [localhost:14200/staff/](http://localhost:14200/staff/) |

**Đăng nhập Admin** bằng `adminEmail` và `adminPassword` trong
`.runtime/dev/credentials.json`. Lần khởi động đầu tiên tạo tệp này cùng khóa
mã hóa dùng cho dữ liệu dev. Giữ tệp trên máy để dùng lại ở các lần chạy sau.
Bạn có thể xem email thử nghiệm tại [MailHog](http://localhost:18025/).

## Các lệnh thường dùng

| Lệnh | Khi nào sử dụng |
| --- | --- |
| `make dev` | Chạy lần đầu hoặc build và khởi động lại sau khi sửa mã nguồn. |
| `make stop` | Dừng ứng dụng và các container dev, giữ dữ liệu cho lần sau. |
| `make start` | Chạy tiếp bản đã build sau khi dừng. Các tiến trình đang chạy được giữ lại. |
| `make restart` | Khởi động lại ứng dụng bằng bản đã build gần nhất. |
| `make status` | Xem trạng thái container, tiến trình và cổng đang dùng. |
| `make logs` | Xem 20 dòng log cuối của từng tiến trình ứng dụng. |
| `make infra` | Chỉ khởi động 5 dịch vụ Docker để phát triển từng thành phần. |
| `make test` | Chạy test backend và unit test frontend. Cần Docker và Google Chrome để chạy bộ test. |
| `make help` | Liệt kê các lệnh. Gõ `make` cũng hiển thị trợ giúp. |

## Dữ liệu và xử lý lỗi khởi động

Môi trường `event-ticketing-dev` có cơ sở dữ liệu riêng và dùng chung các cổng
với `event-ticketing-validation`. Chỉ chạy một môi trường tại một thời điểm.

Nếu ứng dụng chưa sẵn sàng, chạy `make status` để tìm service gặp vấn đề,
sau đó xem `make logs` hoặc mở tệp tương ứng trong `.runtime/dev/`.
Xem thêm [hướng dẫn phát triển và kiểm thử local](docs/local-development.md).

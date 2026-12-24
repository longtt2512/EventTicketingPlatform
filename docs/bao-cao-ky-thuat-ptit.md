# Thiết kế hệ thống bán vé sự kiện trực tuyến

**Môn học** Kiến trúc và thiết kế phần mềm

**Giảng viên hướng dẫn** Lâm Duy Quý

## Mở đầu

### Lý do chọn đề tài

Khi bán vé cho một hội thảo hay chương trình biểu diễn, ban tổ chức cần xác nhận thanh toán trước khi phát vé. Việc đối chiếu thủ công từng khoản chuyển tiền với danh sách đăng ký dễ dẫn đến nhầm lẫn và kéo dài thời gian chờ nhận vé, nhất là khi có nhiều người cùng đăng ký.

Nhóm chọn đề tài “Thiết kế hệ thống bán vé sự kiện trực tuyến” để tìm hiểu cách tự động hóa việc xác nhận thanh toán và phát hành vé điện tử. Đề tài cũng cho phép nhóm vận dụng kiến thức của môn học để phân chia trách nhiệm và thiết kế cách trao đổi dữ liệu giữa các thành phần quản lý đơn hàng, thanh toán và vé.

### Mục tiêu

Đề tài xây dựng nền tảng bán vé trực tuyến từ lúc tạo sự kiện đến đối soát. Ba tiêu chí xuyên suốt là bán trong hạn mức, phát đúng số vé của đơn đã xác nhận và chỉ ghi nhận một lần vào cửa cho mỗi vé. Mỗi khoản thu cần có kết quả đối chiếu để người quản trị xử lý khi số tiền thực thu khác số tiền trên đơn.

### Phạm vi

Hệ thống phục vụ người mua, nhà tổ chức, nhân viên soát vé và quản trị viên. Phiên bản triển khai trên máy phát triển dùng vé vào cửa chung, thanh toán và chi trả mô phỏng. Phân ghế, chuyển nhượng, bán lại vé và tích hợp ngân hàng nằm ngoài phạm vi phiên bản này.

### Phân công công việc

| Họ và tên | Mã sinh viên | Công việc đảm nhận |
| --- | --- | --- |
| Đỗ Thanh Đô | B23DTCN019 |  |
| Trương Thành Long | B23DTCN031 |  |
| Phan Việt Dũng | B23DTCN020 |  |
| Nguyễn Đại Lượng | B23DTCN033 |  |

## Danh mục thuật ngữ

| Thuật ngữ | Ý nghĩa trong báo cáo |
| --- | --- |
| API | Giao diện để các ứng dụng trao đổi dữ liệu. |
| Bounded context | Phạm vi nghiệp vụ có quyền sở hữu dữ liệu và quy tắc riêng. |
| Transaction | Nhóm thao tác cùng thành công hoặc cùng hoàn tác. |
| Allocation | Lượng vé giữ cho một đơn, có trạng thái và hạn riêng. |
| Claim | Bản ghi gắn lần thử với đơn và khóa yêu cầu tại Commerce. |
| Attempt | Lần thử thanh toán do Payment quản lý, dùng mã từ Commerce. |
| Commit và rollback | Ghi nhận hoặc hoàn tác thay đổi của giao dịch cục bộ. |
| Idempotency | Gửi lại cùng yêu cầu không tạo thêm tác động nghiệp vụ. |
| Outbox và inbox | Bản ghi bền vững dùng để phát thông điệp và nhận diện thông điệp đã xử lý. |
| Projection | Bản sao dữ liệu phục vụ đọc, được cập nhật từ nguồn nghiệp vụ. |
| Snapshot | Bản chụp dữ liệu tại một thời điểm, dùng để bảo toàn giá, phí hoặc kết quả báo cáo. |
| DLT | Topic lưu thông điệp không xử lý được sau số lần thử lại giới hạn. |
| PK và FK | Khóa chính và khóa ngoại được cơ sở dữ liệu thực thi. |
| SLO và P95 | Mục tiêu mức dịch vụ và mức thời gian mà 95% phép đo không vượt quá. |
| RPO và RTO | Mức mất dữ liệu và thời gian phục hồi mục tiêu. |
| VND | Đơn vị tiền của luồng bán vé, được lưu bằng số nguyên. |

## Chương 1. Đặc tả bài toán và yêu cầu hệ thống

### 1.1. Bài toán bán vé sự kiện

Nhà tổ chức công bố từng hạng vé với giá, số lượng và thời gian mở bán. Khách có thể đặt nhiều hạng trong một đơn. Trong thời gian khách thanh toán, các vé đã giữ phải được trừ khỏi số còn bán. Khi khách bỏ dở đơn, hệ thống cần đưa phần tồn đó trở lại đúng hạng vé.

Mỗi đơn liên kết ba dữ liệu có vòng đời khác nhau. Commerce theo dõi phần tồn đang giữ, Payment lưu bằng chứng thu tiền và Admission quản lý quyền sử dụng từng vé. Bài toán còn bao gồm xác minh danh tính, phân quyền theo sự kiện, đối chiếu doanh thu và phục hồi những bước bị gián đoạn.

### 1.2. Tác nhân và phạm vi quyền

| Tác nhân | Chức năng chính | Giới hạn dữ liệu |
| --- | --- | --- |
| Khách truy cập | Tìm kiếm và xem thông tin sự kiện. | Dữ liệu đã công khai. |
| Customer | Tìm sự kiện, chọn vé, thanh toán, xem đơn, mở QR và tải PDF. | Đơn và vé thuộc tài khoản hiện tại. |
| Organizer | Nộp hồ sơ, quản lý tổ chức, soạn sự kiện, hạng vé, phân công và theo dõi hoạt động. | Tổ chức và sự kiện được cấp quyền. Quyền MANAGEMENT và FINANCE có phạm vi riêng. |
| Check-in Staff | Xem sự kiện được phân công, quét QR, tra cứu vé, xác nhận vào cửa. | Tài khoản, tổ chức, tư cách thành viên và phân công còn hiệu lực. |
| Admin | Kiểm duyệt, quản trị tài khoản, xử lý ngoại lệ, cấu hình phí và ghi nhận đối soát. | Quyền quản trị được kiểm tra tại backend. Thao tác quan trọng có lịch sử. |

Một tài khoản có thể mang nhiều vai trò. Mỗi dịch vụ kiểm tra lại quyền trên tổ chức, sự kiện, đơn hoặc vé mà người dùng muốn truy cập.

### 1.3. Yêu cầu chức năng

| Nhóm | Nội dung được triển khai |
| --- | --- |
| Tài khoản và tổ chức | Đăng ký, xác thực email, đăng nhập, làm mới phiên, khôi phục mật khẩu, xét duyệt đơn vị tổ chức, thành viên và tài khoản nhận tiền. |
| Sự kiện và tồn kho | Lưu nháp từng phần, gửi duyệt, từ chối hoặc phê duyệt, công bố, tải ảnh, quản lý hạng vé và hạn mức, tạm dừng bán và hủy. |
| Khám phá và đặt vé | Tìm kiếm công khai, đọc giá hiện hành, chấp thuận điều khoản, giữ vé, đơn miễn phí hoặc trả phí, lịch sử đơn. |
| Thanh toán | Phiên QR hoặc thẻ mẫu, callback được xác minh, giao dịch chưa rõ kết quả, đối chiếu lại và bằng chứng hoàn mô phỏng. |
| Vé và vào cửa | Phát hành vé có QR ổn định, tải PDF, soát vé trực tuyến, tra cứu thủ công, xem lịch sử và thống kê. |
| Tài chính và vận hành | Lưu mức phí theo đơn, đối soát một lần cho mỗi sự kiện, lập báo cáo, xuất CSV, tổng hợp nhật ký, cấu hình và gửi thư. |

### 1.4. Quy tắc nghiệp vụ cốt lõi

**Giữ vé.** Mỗi đơn thuộc một sự kiện và lưu giá, điều khoản, phí tại thời điểm tạo. Hệ thống giữ vé trong 10 phút tính từ thời điểm Finance chụp phí. Khi hai khách cùng mua vé cuối, chỉ yêu cầu vượt qua kiểm tra tồn kho dưới khóa mới được ghi nhận.

**Xác nhận đơn.** Đơn miễn phí cần lệnh xác nhận của người mua. Với đơn trả phí, Commerce kiểm tra bằng chứng thu tiền từ Payment. Một lần thử thất bại vẫn cho phép khách thử lại trong thời gian hợp lệ. Khoản thu thừa hoặc đến muộn cần được đối chiếu.

**Vào cửa.** Mỗi vé được dùng một lần, từ hai giờ trước khi bắt đầu đến trước lúc sự kiện kết thúc. Khi hủy sự kiện, hệ thống phải đóng quyền vào cửa trước khi công bố trạng thái đã hủy. Vé đã sử dụng vẫn giữ lịch sử.

**Đối soát.** Mỗi sự kiện có tối đa một đợt đối soát. Đợt này chỉ được hoàn tất sau khi kiểm tra được khoản thu, các điều chỉnh, phí và đích nhận tiền. Trạng thái chuyển tiền chưa rõ phải được xác minh trước khi xử lý tiếp.

### 1.5. Yêu cầu phi chức năng

| Chỉ tiêu trong đặc tả | Mục tiêu | Mức đáp ứng hiện tại |
| --- | --- | --- |
| Sẵn sàng | 99,9% | Cần số liệu vận hành thực tế. |
| Người dùng đồng thời | 5.000 | Chưa có phép đo tải tương ứng. |
| API đọc | P95 không quá 500 ms | Cần đo độ trễ khi có tải. |
| Đặt vé và check-in | P95 không quá 1.000 ms | Cần đo riêng hai luồng dưới tải. |
| Phát hành vé | P95 không quá 30 giây | Chưa có tập phép đo phân vị. |
| Phục hồi | RPO ≤ 5 phút, RTO ≤ 60 phút | Hồ sơ nghiệm thu chưa có kết quả diễn tập sao lưu và khôi phục. |
| Khả năng tiếp cận | WCAG 2.2 AA | Có kiểm tra giao diện giới hạn, chưa chứng nhận đầy đủ. |

Các ngưỡng trong bảng là mục tiêu thiết kế. Việc xác nhận cần phép đo tải, đánh giá khả năng tiếp cận và diễn tập khôi phục dữ liệu.

## Chương 2. Thiết kế kiến trúc phần mềm

### 2.1. Kiến trúc tổng thể

Bốn ứng dụng Angular gửi yêu cầu HTTP qua API Gateway đến chín dịch vụ nghiệp vụ. Mỗi dịch vụ nghiệp vụ có lược đồ và tài khoản PostgreSQL riêng. Kafka chuyển thông điệp giữa các dịch vụ, MinIO lưu tệp và MailHog nhận thư trong môi trường phát triển.

![Hình 2.1 Kiến trúc tổng thể hệ thống](technical-system-assets/architecture.png)

Các hình mô tả thành phần, tương tác và môi trường triển khai theo các góc nhìn của arc42 và C4.

#### Phân chia miền nghiệp vụ

Commerce giữ sự kiện, tồn kho và đơn trong cùng miền để giao dịch giữ vé được nguyên tử. Payment bảo toàn khoản thu độc lập với khả năng xác nhận đơn. Admission quản lý từng vé. Finance quản lý phí và số tiền đủ điều kiện đối soát.

![Hình 2.2 Phân chia các miền nghiệp vụ](technical-system-assets/service-boundaries.png)

Identity quản lý danh tính. Organization xác định quyền theo tổ chức và sự kiện. Discovery và Admin Operations lưu bản sao phục vụ truy vấn. Khi đặt vé hoặc xác nhận đối soát, dịch vụ xử lý đọc lại dữ liệu từ nơi quản lý nghiệp vụ.

#### Công nghệ và tổ chức ứng dụng

| Thành phần | Công nghệ | Vai trò |
| --- | --- | --- |
| Frontend | Angular 19.2, TypeScript 5.8, RxJS 7.8 | Giao diện theo vai trò, quản lý phiên và gọi API. |
| API Gateway | Spring Cloud Gateway, BOM 2024.0.1 | Định tuyến HTTP và cấu hình CORS. |
| Backend | Java 21, Spring Boot 3.4.4 | Xử lý nghiệp vụ, phân quyền, giao dịch và tác vụ nền. |
| Dữ liệu | PostgreSQL 16, JPA và JdbcTemplate | Dữ liệu quan hệ, khóa, ràng buộc và truy vấn. |
| Truyền thông | Kafka, thông điệp JSON có phiên bản | Phân phối sự kiện giữa các dịch vụ. |
| Tệp và email | MinIO, SMTP qua MailHog | Lưu đối tượng và gửi thư trong môi trường local. |

Các ứng dụng dùng chung thư viện quản lý phiên và kiểu dữ liệu API. Angular quản lý trạng thái bằng signals và RxJS. Trình duyệt giữ access token trong bộ nhớ. Hạ tầng có Redis và cấu hình Schema Registry ở môi trường local. Commerce giữ vé bằng PostgreSQL và các dịch vụ trao đổi thông điệp Kafka dạng JSON.

### 2.2. Giao tiếp và ranh giới giao dịch

REST đáp ứng các quyết định cần phản hồi ngay, chẳng hạn kiểm tra quyền hoặc báo phí. Kafka chuyển thông tin sau khi dịch vụ nguồn đã ghi nhận thay đổi. Vì vậy khách có thể thấy đơn đã xác nhận trước khi vé sẵn sàng.

![Hình 2.3 Hai hình thức giao tiếp giữa các dịch vụ](technical-system-assets/communication-patterns.png)

**Giao dịch cục bộ.** Mỗi dịch vụ tự commit dữ liệu của mình. Nghiệp vụ phân tán dùng REST, outbox, inbox và tác vụ phục hồi để đạt nhất quán cuối cùng. Hệ thống hiện tại không dùng XA hay cam kết hai pha (2PC) giữa Commerce, Finance và Payment.

**Hệ quả khi lỗi.** Nếu Finance đã lưu báo phí và Commerce gặp lỗi khi ghi đơn, Commerce hoàn tác thay đổi tồn kho và đơn trong giao dịch của mình. Báo phí tại Finance vẫn tồn tại. Nếu khách bỏ dở một đơn đã tạo, Commerce trả vé bằng giao dịch mới khi đơn hết hạn hoặc bị hủy (Hình 3.13).

**Đánh đổi.** Dùng chung máy chủ PostgreSQL giúp đơn giản hóa triển khai nhưng các dịch vụ cùng chịu ảnh hưởng khi máy chủ lỗi. Khóa theo sự kiện bảo vệ tồn kho và có thể khiến người mua cùng sự kiện phải chờ nhau.

### 2.3. Thiết kế các dịch vụ

Controller tiếp nhận HTTP. Lớp nghiệp vụ kiểm tra quyền và trạng thái, repository thực hiện truy vấn và khóa dữ liệu. Các lớp client gọi dịch vụ khác qua REST. Consumer tiếp nhận thông điệp và worker thực hiện công việc nền.

![Hình 2.4 Các thành phần xử lý đơn trong Event Commerce](technical-system-assets/commerce-components.png)

Identity và Organization dùng JPA cho nhiều thực thể. Commerce, Payment, Admission và Finance dùng JdbcTemplate ở các luồng cần câu lệnh SQL và khóa tường minh. Mỗi dịch vụ ghi dữ liệu trong lược đồ mình quản lý.

#### API Gateway

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Nhận yêu cầu HTTP, định tuyến và cấu hình CORS cho các cổng giao diện. |
| Dữ liệu sở hữu | Cấu hình tuyến. Các dịch vụ đích lưu dữ liệu nghiệp vụ. |
| Thành phần | Spring Cloud Gateway và cấu hình route theo nhóm tài nguyên. |
| API | Chuyển các nhóm tài nguyên đăng nhập, người dùng, sự kiện, đơn, thanh toán, vé, tìm kiếm và đối soát tới dịch vụ tương ứng. |
| Phối hợp | Route cụ thể được xét trước route tổng quát. API nội bộ không được công khai qua gateway. |
| Nhất quán | Dịch vụ đích kiểm tra quyền và trạng thái giao dịch. Gateway chuyển tiếp kết quả. |
| Phục hồi | Giao diện nhận lỗi từ dịch vụ đích. Việc gửi lại tuân theo quy tắc của từng nghiệp vụ. |

![Hình 2.5 Định tuyến các tài nguyên thuộc đơn hàng](technical-system-assets/gateway-routing.png)

#### Identity Service

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Đăng ký, xác thực email, đăng nhập, làm mới phiên, khôi phục mật khẩu và quản trị tài khoản. |
| Dữ liệu sở hữu | Lược đồ `identity` gồm users, user_roles, verification_tokens, refresh_sessions, security_audit và email_deliveries. |
| Thành phần | AuthService quản lý tài khoản, TokenService cấp token và CurrentAccountService xác minh phiên. |
| API | `/auth`, `/internal/users/{id}/security-state` và `/internal/users/{id}/notification-contact`. |
| Phối hợp | Cung cấp danh tính, trạng thái phiên và liên hệ cho các dịch vụ nghiệp vụ. Thư xác thực do worker Identity gửi. |
| Nhất quán | Mật khẩu dùng Argon2, JWT dùng RS256. Identity lưu giá trị băm và thay mới refresh token sau khi dùng. Lịch sử được ghi cùng thay đổi tài khoản. |
| Phục hồi | Identity từ chối phiên đã thu hồi hoặc token đã dùng. Lỗi kiểm tra trạng thái hiện hành làm yêu cầu xác thực thất bại. |

**Ví dụ thu hồi phiên.** Một khách đang mở trang đơn hàng trên hai cửa sổ. Sau khi đăng xuất, lần gọi tiếp theo mang mã phiên cũ phải qua `requireSession`. Identity kiểm tra trạng thái ACTIVE và tìm phiên cùng họ token còn hiệu lực, chưa bị dùng hoặc thu hồi. Khi không còn phiên hợp lệ, dịch vụ từ chối yêu cầu.

#### Organization Service

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Xét duyệt tổ chức, quản lý thành viên, quyền MANAGEMENT và FINANCE, nhân viên và tài khoản nhận tiền. |
| Dữ liệu sở hữu | Lược đồ `organization` gồm organizer_applications, organizations, organization_members, verification_documents, event_staff_assignments và payout_destinations. |
| Thành phần | OrganizerApplicationService, OrganizationManagementService, StaffAssignmentService và PayoutService. |
| API | Quản lý hồ sơ, thành viên và phân công. API nội bộ kiểm tra quyền và xác nhận đích nhận tiền. |
| Phối hợp | Đọc người dùng từ Identity, sự kiện từ Commerce và cung cấp phạm vi quyền cho các dịch vụ liên quan. |
| Nhất quán | Thành viên được xác định theo tổ chức và người dùng. Mỗi tổ chức có tối đa một đích nhận tiền ACTIVE. Thay đổi đích nhận làm tăng phiên bản. |
| Phục hồi | Lưu xác nhận theo đợt đối soát và dấu vết yêu cầu. Ghi thông báo vào outbox cùng quyết định nghiệp vụ. |

![Hình 2.6 Danh tính và phạm vi quyền trên tài nguyên](technical-system-assets/authorization-model.png)

#### Event Commerce Service

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Nội dung và vòng đời sự kiện, hạng vé, tồn kho, giữ chỗ, xác nhận và hết hạn đơn. |
| Dữ liệu sở hữu | Lược đồ `event_commerce` gồm events, ticket_types, inventory_allocations, allocation_lines, orders, order_items, order_requests và event_outbox. |
| Thành phần | EventService, InventoryService, OrderService và EventCancellation. Các repository khóa sự kiện và đơn. |
| API | Tra giá, giữ vé, xem đơn, hủy và xác nhận miễn phí. API nội bộ cấp claim và dữ liệu phát hành, báo cáo. |
| Phối hợp | Identity xác minh khách. Organization kiểm tra tổ chức. Finance báo phí, Payment chuyển bằng chứng và Admission đóng cổng khi hủy. |
| Nhất quán | Khóa sự kiện trước đơn. Commerce ghi phần giữ vé, đơn, bản chụp phí, yêu cầu và outbox cùng giao dịch. Hạn giữ ban đầu được bảo toàn khi gửi lại. |
| Phục hồi | Hết hạn hoặc hủy đơn hợp lệ sẽ trả vé. Khi hủy sự kiện dở dang, cờ cancellation_pending chặn bán mới cho tới khi đóng cổng xong. |

**Tranh chấp vé cuối.** Khi hai khách cùng đặt vé cuối, Commerce lần lượt kiểm tra hai yêu cầu dưới khóa sự kiện. Nếu giao dịch đầu giữ được vé, giao dịch sau nhận lỗi `INSUFFICIENT_INVENTORY` vì số vé còn bán bằng 0. Nếu giao dịch đầu hoàn tác, khách thứ hai vẫn có thể giữ vé.

#### Payment Service

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Quản lý từng lần thử QR hoặc thẻ, biên nhận, khoản thu, ngoại lệ, bằng chứng hoàn và phí cổng thanh toán. |
| Dữ liệu sở hữu | Lược đồ `payment` gồm attempts, receipts, transactions, exceptions, return_evidence, gateway_reconciliations và sổ tài chính. |
| Thành phần | PaymentService, CheckoutService, ReceiptService và FinancialLedger. MockDeliveryWorker chuyển kết quả từ nhà cung cấp mô phỏng. |
| API | Tạo lần thử, đọc phiên, chọn QR hoặc thẻ và nhận webhook local-mock. Cung cấp sổ tiền cho Finance. |
| Phối hợp | Commerce cấp claim và quyết định áp dụng khoản thu. Khi Finance yêu cầu xác nhận, Payment kiểm tra đích nhận tại Organization. |
| Nhất quán | Xác minh HMAC, khóa theo nhà cung cấp, đơn vị nhận và mã tham chiếu. Lưu biên nhận cùng thay đổi sổ tiền. Bảo vệ các giao dịch SUCCESS và REFUNDED khi nhận lại kết quả. |
| Phục hồi | Dùng khóa cũ để tìm lại lần thử. Chỉ đóng phiên chưa dùng khi có đủ căn cứ. Kết quả UNKNOWN cần đối chiếu. |

**Mất phản hồi khi tạo lần thử.** Nếu Commerce đã cấp claim nhưng Payment dừng trước khi ghi phiên, lần gọi lại cùng mã đơn và khóa yêu cầu sẽ lấy lại `attemptId`. Payment tạo bổ sung bản ghi còn thiếu. Khách có thể tiếp tục với cùng lần thử và hạn giữ ban đầu.

#### Ticket Admission Service

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Phát hành từng vé, QR, PDF riêng tư, tra cứu, check-in và đóng quyền vào cửa khi hủy. |
| Dữ liệu sở hữu | Lược đồ `ticket_admission` gồm issuance_obligations, tickets, event_gates, admissions, admission_requests, inbox và outbox. |
| Thành phần | IssuanceService, IssuanceWorker, Credentials, AdmissionService, EventGates và TicketFacts. |
| API | Xem vé, tải PDF, kiểm tra tiến độ, quét, tra cứu và xác nhận thủ công. API nội bộ đóng cổng theo sự kiện. |
| Phối hợp | Commerce xác nhận đơn và sự kiện, Identity cung cấp liên hệ, Organization kiểm tra phân công hiện hành. |
| Nhất quán | Ghi inbox và nghĩa vụ trước ACK. Khóa duy nhất cho từng đơn vị vé, khóa cổng và ràng buộc duy nhất cho mỗi lượt vào cửa ngăn ghi trùng. |
| Phục hồi | Khi nguồn lỗi, nghĩa vụ vẫn PENDING. Dùng lại khóa khi mất phản hồi. Khi hủy, lịch sử vé đã dùng được giữ và vé chưa dùng chuyển VOIDED. |

**Hai thiết bị cùng quét một vé.** Hai lệnh có khóa yêu cầu khác nhau cùng đi qua cổng của sự kiện. Thiết bị đến trước chuyển vé từ ISSUED sang CHECKED_IN. Thiết bị sau đọc trạng thái đã dùng và nhận ALREADY_USED. Trường hợp gửi lại đúng yêu cầu đầu tiên được xử lý riêng ở Hình 3.16.

#### Finance Service

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Cấu hình phí, lưu báo phí cố định theo đơn, kiểm tra điều kiện đối soát và ghi bằng chứng hoàn tất từng đợt. |
| Dữ liệu sở hữu | Lược đồ `finance` gồm commission_configs, commission_quotes, settlements, settlement_items, quyết định hoàn tất, audit và outbox. |
| Thành phần | CommissionService, SettlementEligibility, SettlementService, SettlementCompletion và FinanceSources. |
| API | Báo phí cho Commerce. Tổ chức yêu cầu đối soát. Admin tiếp nhận xử lý và ghi bằng chứng hoàn tất. |
| Phối hợp | Commerce cung cấp dữ liệu đơn. Finance gọi Payment để kiểm tra sổ tiền. Payment gọi Organization để xác nhận đích nhận. |
| Nhất quán | Mỗi sự kiện có tối đa một đợt đối soát. Mỗi đơn chỉ được đưa vào một đợt. Finance ghi SETTLED sau khi nhận đủ bằng chứng hợp lệ. |
| Phục hồi | Dùng lại bằng chứng đã lưu sau khi mất phản hồi. Số tiền bằng 0 dùng NO_TRANSFER. Số tiền dương cần bằng chứng PAID mô phỏng. |

**Thay đổi cấu hình phí.** Đơn cũ tiếp tục dùng bản chụp đã ghi. Khi nhận lại cùng mã đơn và cùng nội dung, CommissionService trả báo phí trước đó. Nếu cùng mã đơn đi kèm các dòng vé khác, Finance báo IDEMPOTENCY_CONFLICT. Cấu hình mới chỉ áp dụng cho yêu cầu báo phí mới đủ điều kiện.

#### Discovery Service

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Tìm sự kiện công khai, danh sách người tham dự, dashboard và CSV. |
| Dữ liệu sở hữu | Lược đồ `discovery` gồm public_events, event_attendees, projection báo cáo, snapshot, version và inbox. |
| Thành phần | ProjectionService, AttendeeProjection, ReportingProjection, ReportingBackfill, ReportService và ReportCalculator. |
| API | `/discover/events`, báo cáo cho tổ chức và Admin, danh sách người tham dự qua API nội bộ. |
| Phối hợp | Nhận thông điệp từ Commerce, Payment, Admission và Finance. Đồng bộ bù từ nguồn Commerce. |
| Nhất quán | Inbox chống trùng, chỉ áp dụng phiên bản mới hơn. Dashboard và CSV dùng chung snapshotId, bộ lọc và thời điểm dữ liệu. |
| Phục hồi | Đọc từng trang và quét lại để tiếp nhận các thay đổi ghi muộn. Giao dịch đặt vé và đối soát dùng dữ liệu từ dịch vụ gốc. |

![Hình 2.7 Dữ liệu nguồn và bản chụp báo cáo](technical-system-assets/reporting-flow.png)

**Đối chiếu số liệu.** Một đơn có thể được xác nhận hôm nay nhưng được hoàn tiền vào ngày mai. Khi lọc theo ngày, doanh số gắn với lúc xác nhận đơn và khoản hoàn gắn với ngày ghi nhận bằng chứng hoàn. Người dùng xuất CSV theo đúng bản chụp đã xem để tránh lệch dữ liệu trong lúc có thêm giao dịch.

#### Notification Service

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Thư đơn hàng, vé sẵn sàng, hủy, nhắc lịch và thông báo vận hành. Thư xác thực thuộc Identity. |
| Dữ liệu sở hữu | Lược đồ `notification` gồm inbox và công việc gửi theo loại thông báo. |
| Thành phần | OperationsPoller, MailWorker, TicketMailWorker và OperationsMailWorker. |
| API | Tiếp nhận qua Kafka và định kỳ truy vấn các API nội bộ bằng REST. |
| Phối hợp | Đọc nguồn thông báo qua REST nội bộ, lấy liên hệ từ Identity và kiểm tra tình trạng vé tại Admission trước khi báo có vé. |
| Nhất quán | Ghi công việc trước khi xác nhận nguồn. Khóa theo đơn và loại thư hoặc theo nghĩa vụ và người nhận. Thư READY hết điều kiện được đánh dấu skipped_at. |
| Phục hồi | Khi SMTP lỗi, tác vụ nền gửi lại thư. Nếu SMTP đã nhận thư mà thời điểm gửi chưa được lưu, người nhận có thể nhận thư lặp. |

**Thư đến sau khi sự kiện bị hủy.** Nếu SMTP tạm dừng lúc phát vé, hàng đợi có thể đồng thời chứa thư READY và CANCELLED. Khi gửi lại, worker kiểm tra cổng và tình trạng vé. Thư READY được bỏ qua nếu đã mất hiệu lực. Thư hủy vẫn dùng tên sự kiện từ đơn gốc.

#### Admin Operations Service

| Khía cạnh | Thiết kế |
| --- | --- |
| Trách nhiệm | Cấu hình vận hành được cho phép và lịch sử tổng hợp cho Admin. |
| Dữ liệu sở hữu | Lược đồ `admin_audit` gồm settings, audit_records và source_cursors. |
| Thành phần | SettingsService kiểm tra tên cấu hình và phiên bản. Tác vụ nền thu thập nhật ký theo con trỏ phân trang. |
| API | `/admin/settings`, `/admin/audit-logs`, `/internal/operations/settings`. |
| Phối hợp | Đọc nhật ký từ các dịch vụ và cung cấp cấu hình thời gian nhắc lịch, địa chỉ email hỗ trợ. |
| Nhất quán | Nhận diện bản ghi theo cặp nguồn và mã, che dữ liệu nhạy cảm. Dịch vụ tạo giao dịch giữ lịch sử gốc. |
| Phục hồi | Khi nguồn lỗi, tác vụ giữ con trỏ để tiếp tục thu thập. Các nghiệp vụ phê duyệt và đối soát do dịch vụ tương ứng xử lý. |

**Giới hạn cấu hình.** Quản trị viên có thể sửa `supportEmail` và số giờ nhắc lịch `reminderLeadHours` trong khoảng 1–168 giờ. Thời gian giữ vé 10 phút và thời điểm mở soát vé trước hai giờ là chính sách cố định trên giao diện cấu hình. Khi sửa, người quản trị gửi kèm phiên bản và lý do.

#### Hợp đồng liên dịch vụ và xử lý lỗi

| Bên gọi | Bên nhận | Nội dung trao đổi | Khi gián đoạn |
| --- | --- | --- | --- |
| Dịch vụ nghiệp vụ | Identity | Tài khoản và phiên hiện hành. | Không cấp quyền khi chưa xác minh. |
| Commerce, Admission, Finance | Organization | Thành viên, phân công, đích nhận tiền. | Không dùng quyền cũ từ giao diện. |
| Commerce | Finance | Báo phí cho đơn. | Commerce hoàn tác tạo đơn. Finance giữ báo phí đã ghi. |
| Payment | Commerce | Đơn và quyền mở lần thử thanh toán. | Gửi lại cùng khóa yêu cầu. |
| Admission | Commerce | Đơn đã xác nhận và sự kiện. | Giữ nghĩa vụ PENDING để thử lại. |
| Commerce | Admission | Đóng quyền vào cửa. | Giữ cancellation_pending và tiếp tục thử lại. |
| Finance | Payment | Đối chiếu sổ tiền và xác minh bằng chứng. | Gửi lại yêu cầu có cùng mã băm. |
| Payment | Organization | Chấp thuận phiên bản đích nhận tiền. | Gửi lại yêu cầu có cùng mã băm. |

Dịch vụ phát ghi thông điệp vào outbox. Dịch vụ nhận dùng inbox để nhận biết thông điệp lặp. Với REST, mỗi tích hợp đặt thời hạn chờ riêng. Gọi REST trong giao dịch có thể kéo dài thời gian giữ khóa. Khi mất phản hồi, phía gọi cần dùng lại mã nghiệp vụ của yêu cầu đã gửi.

### 2.4. Thiết kế cơ sở dữ liệu

#### Phân vùng sở hữu dữ liệu

PostgreSQL lưu 84 bảng nghiệp vụ thuộc chín lược đồ. Các dịch vụ liên kết dữ liệu qua định danh, API hoặc sự kiện. Phụ lục A liệt kê từng bảng và khóa liên quan.

| Schema | Số bảng | Dữ liệu chủ đạo |
| --- | --- | --- |
| identity | 6 | Tài khoản và phiên đăng nhập. |
| organization | 9 | Tổ chức, thành viên, phân công và đích nhận tiền. |
| event_commerce | 19 | Sự kiện, tồn kho và đơn hàng. |
| payment | 15 | Lần thử, khoản thu, hoàn và ngoại lệ. |
| ticket_admission | 7 | Vé, cổng soát vé và lịch sử vào cửa. |
| finance | 12 | Cấu hình phí, báo phí và đối soát. |
| discovery | 9 | Tìm kiếm, người tham dự và báo cáo. |
| notification | 4 | Công việc gửi thông báo. |
| admin_audit | 3 | Cấu hình vận hành và nhật ký tổng hợp. |
| Tổng | 84 | Dữ liệu của các miền nghiệp vụ. |

#### Quy ước và lựa chọn mô hình

UUID định danh thực thể, `timestamptz` lưu thời gian và `bigint` lưu tiền VND. Phí theo tỷ lệ dùng điểm cơ bản, chẳng hạn 500 bps tương ứng 5%. Các bảng quan hệ có khóa chính, khóa ngoại và ràng buộc kiểm tra. JSONB lưu thông điệp, bằng chứng và bản chụp.

Đơn lưu giá, tên vé, điều khoản và phí tại thời điểm tạo. Ràng buộc CHECK dùng `IS TRUE` để từ chối bản chụp phí thiếu dữ liệu. Trigger bảo vệ bản chụp đã lưu khỏi thay đổi.

#### Mô hình sự kiện và đơn hàng

![Hình 2.8 Quan hệ dữ liệu của Event Commerce](technical-system-assets/commerce-erd.png)

| Bảng và trường | Kiểu và ràng buộc | Vai trò |
| --- | --- | --- |
| events.id | UUID, PK | Định danh sự kiện và hàng khóa chung cho thao tác thương mại. |
| events.status và version | VARCHAR có CHECK, BIGINT | Vòng đời và kiểm tra bản sửa đổi. |
| events.start_at và end_at | TIMESTAMPTZ, có thể NULL khi nháp | Kiểm tra thứ tự thời gian và điều kiện theo trạng thái. |
| events.cancellation_pending | BOOLEAN | Chặn hoạt động mới khi giao thức hủy chưa hoàn tất. |
| ticket_types.event_id | UUID, FK đến events | Một sự kiện có nhiều hạng vé. |
| ticket_types.quota, reserved, sold | INTEGER, CHECK | Hạn mức dương. Số giữ và bán đều không âm, tổng tối đa bằng hạn mức. |
| ticket_types.price | BIGINT, không âm | Giá hiện hành cho đơn tạo mới. |
| inventory_allocations.state | VARCHAR có CHECK | ACTIVE, CONSUMED, RELEASED hoặc EXPIRED. |
| allocation_lines | PK allocation_id và ticket_type_id | Số lượng và giá khi giữ vé, FK đến allocation và hạng vé. |
| orders.total_vnd và expires_at | BIGINT, TIMESTAMPTZ | Tổng tiền và hạn giữ ban đầu. |
| orders.applied_payment_id | UUID, UNIQUE, có thể NULL | Một khoản thu chỉ được áp dụng cho tối đa một đơn. |
| orders.commission_snapshot | JSONB, có thể NULL với đơn cũ | Dữ liệu phí bất biến. Thiếu bản chụp cần được xác minh. |
| order_items | PK id, UNIQUE order_id và ticket_type_id | Định danh dòng dùng tiếp khi phát hành từng vé. |
| order_requests | PK actor_id và request_key | Lưu fingerprint và kết quả cho gửi lại cùng yêu cầu. |

Trong ERD, đường liền thể hiện khóa ngoại, đường đứt thể hiện tham chiếu logic. Ứng dụng dùng chung UUID cho `orders.id` và `inventory_allocations.id`. Ứng dụng cũng duy trì liên kết từ `order_items.ticket_type_id` đến hạng vé.

#### Mô hình thanh toán và vé

Payment lưu riêng lần thử, biên nhận và giao dịch. Bộ ba nhà cung cấp, đơn vị nhận tiền và mã tham chiếu xác định một giao dịch duy nhất. Khoản thu chưa ánh xạ đến đơn vẫn được lưu để đối chiếu.

![Hình 2.9 Quan hệ giữa khoản thu, vé và đối soát](technical-system-assets/transaction-erd.png)

Mỗi giao dịch có tối đa một hồ sơ ngoại lệ. Mã tham chiếu bằng chứng hoàn tiền phải duy nhất. Tổng tiền hoàn tối đa bằng khoản thu. Phí cổng cần bằng chứng đối chiếu.

Bộ ba `order_id`, `item_id` và `ordinal` xác định từng vé. Giá trị băm phục vụ tra cứu, bản mã giúp khôi phục QR. Cột `admissions.ticket_id` có khóa ngoại và ràng buộc duy nhất. Admission lưu cả quyết định để trả lại khi mất phản hồi.

#### Liên kết tài khoản, tổ chức và đối soát

Quan hệ thành viên dùng khóa ghép gồm mã tổ chức và mã người dùng. Bản phân công nhân viên tham chiếu khóa này. Chỉ mục duy nhất có điều kiện giới hạn mỗi tổ chức ở một đích nhận tiền ACTIVE. Phiên bản tăng khi đổi đích nhận.

Finance giới hạn một đợt đối soát cho mỗi sự kiện và một dòng đối soát cho mỗi đơn. Mã tham chiếu chi trả phải duy nhất. Payment và Organization lưu bằng chứng của mình trong bảng `payout_authorizations` tại từng dịch vụ.

#### Bất biến và kiểm soát đồng thời

Với mỗi hạng vé, gọi Q là hạn mức, R là số đang giữ và S là số đã bán. Số còn lại A = Q − R − S. Ràng buộc CHECK bảo vệ từng hạng. Commerce kiểm tra tổng hạn mức so với sức chứa khi đã khóa sự kiện.

![Hình 2.10 Tồn kho khi giữ, xác nhận và trả vé](technical-system-assets/inventory-example.png)

Commerce khóa sự kiện trước khi khóa đơn. Admission khóa cổng khi phát vé, soát vé hoặc hủy sự kiện. Khóa theo người gửi và mã yêu cầu kết hợp với kết quả đã lưu giúp xử lý an toàn các lần gửi lại.

#### Chỉ mục và thay đổi lược đồ

| Chỉ mục đang có | Mục đích của truy vấn được hỗ trợ |
| --- | --- |
| order_customer và order_event | Lịch sử đơn theo chủ sở hữu hoặc sự kiện, sắp theo created_at và id. |
| order_expiry | Tìm đơn PENDING_PAYMENT đến hạn mà không quét toàn bộ lịch sử. |
| event_outbox_pending và outbox_pending | Worker lấy thông điệp chưa phát, theo thời điểm sẵn sàng. |
| ticket_owner_page và ticket_event | Danh sách vé của khách và thống kê theo sự kiện. |
| admission_event_page | Lịch sử vào cửa theo thời điểm và mã admission. |
| public_upcoming và public_popular | Danh sách khám phá theo thời gian hoặc số vé confirmed. |
| report_scope và audit_time | Giới hạn projection theo tổ chức và truy vấn audit theo thời gian. |

Các tệp Flyway được đánh phiên bản riêng cho từng dịch vụ. Migration V6 của Payment bổ sung trạng thái EXPIRED cho lần thử. Migration V4 của Notification thêm thời điểm bỏ qua thư đã mất hiệu lực.

### 2.5. Hợp đồng REST

Các đường dẫn trong hai bảng dưới đây dùng tiền tố `/api/v1`. Với lệnh sửa sự kiện và đối soát, phía gọi gửi phiên bản hiện tại qua `If-Match`. Hợp đồng OpenAPI mô tả dữ liệu đầu vào, đầu ra và mã lỗi.

#### Sự kiện, đặt vé và thanh toán

| Thao tác | Phương thức và đường dẫn |
| --- | --- |
| Đăng nhập và làm mới phiên | POST `/auth/login`, POST `/auth/refresh` |
| Gửi duyệt | POST `/organizations/{organizationId}/events/{eventId}/submit` |
| Duyệt hoặc từ chối | POST `/admin/events/{eventId}/approve`, POST `/admin/events/{eventId}/reject` |
| Công bố sự kiện | POST `/organizations/{organizationId}/events/{eventId}/publish` |
| Hủy sự kiện | POST `/organizations/{organizationId}/events/{eventId}/cancel`, POST `/admin/events/{eventId}/cancel` |
| Tìm sự kiện | GET `/discover/events` |
| Lấy giá và phiên bản | GET `/events/{id}/booking` |
| Giữ vé và tạo đơn | POST `/orders/reservations` |
| Đọc đơn hoặc hủy đơn | GET `/orders/{id}`, POST `/orders/{id}/cancel` |
| Xác nhận đơn miễn phí | POST `/orders/{id}/confirm-free` |
| Tạo lần thử | POST `/orders/{id}/payment-attempts` |
| Đọc phiên | GET `/payment-sessions/{id}` |
| Chọn QR hoặc thẻ | POST `/payment-sessions/{id}/method` |
| Đọc kết quả | GET `/orders/{id}/payment-status` |
| Nhận webhook | POST `/webhooks/payments/local-mock` |

#### Vé, vào cửa và đối soát

| Thao tác | Phương thức và đường dẫn |
| --- | --- |
| Danh sách vé của đơn | GET `/orders/{orderId}/tickets` |
| Xem vé và tải PDF | GET `/tickets/{ticketId}`, GET `/tickets/{ticketId}/pdf` |
| Quét QR | POST `/check-in/events/{eventId}/scan` |
| Tra cứu mã vé | POST `/check-in/events/{eventId}/lookup` |
| Xác nhận thủ công | POST `/check-in/events/{eventId}/lookup/{ticketId}/confirm` |
| Yêu cầu đối soát | POST `/organizations/{org}/settlements` |
| Bắt đầu xử lý | POST `/admin/settlements/{id}/process` |
| Cập nhật đích nhận | POST `/admin/settlements/{id}/refresh-destination` |
| Chưa rõ kết quả | POST `/admin/settlements/{id}/unknown` |
| Xác nhận chưa chi trả | POST `/admin/settlements/{id}/fail` |
| Nộp bằng chứng | POST `/admin/settlements/{id}/settle` |

#### Ví dụ yêu cầu giữ vé

Lấy `selectionVersion` từ báo giá. Gửi `Idempotency-Key` gồm 8–128 chữ Latin, chữ số, dấu gạch ngang hoặc gạch dưới. Máy chủ tính tổng tiền.

```json
{
  "eventId": "11111111-1111-4111-8111-111111111111",
  "lines": [{
    "ticketTypeId": "22222222-2222-4222-8222-222222222222",
    "quantity": 2
  }],
  "selectionVersion": "gia-tri-lay-tu-booking-quote",
  "termsAccepted": true
}
```

Khi gặp `IDEMPOTENCY_CONFLICT`, khách kiểm tra đơn cũ. Khi giá thay đổi (`PRICE_CHANGED`), khách tải lại giá và xác nhận lựa chọn mới.

### 2.6. Hợp đồng sự kiện Kafka

Thông điệp JSON có `eventId`, `eventType`, `eventVersion`, `occurredAt`, `producer`, `aggregateType`, `aggregateId`, `correlationId`, `causationId` và `payload`. Mã `eventId` ở lớp bao định danh thông điệp. Mã sự kiện bán vé nằm trong dữ liệu nghiệp vụ. Kafka dùng mã thực thể làm khóa. Phiên bản hợp đồng và phiên bản dữ liệu phục vụ hai phép kiểm tra riêng.

#### Sự kiện và đơn hàng

| Chủ đề Kafka | Bên phát | Tác dụng chính |
| --- | --- | --- |
| event.event.approved.v1 | Commerce | Ghi nhận phê duyệt, chờ công bố. |
| event.event.published.v1 | Commerce | Công bố sự kiện cho Discovery. |
| event.event.updated.v1 | Commerce | Cập nhật nội dung, hạng vé, tồn kho hoặc vòng đời. |
| event.event.cancelled.v1 | Commerce | Báo hủy sau khi đóng cổng để Payment rà soát khoản thu. |
| event.order.created.v1 | Commerce | Ghi nhận đơn mới cùng bản chụp dữ liệu. |
| event.order.confirmed.v1 | Commerce | Lên lịch phát vé, gửi thư xác nhận đơn và cập nhật dữ liệu đọc. |
| event.order.cancelled.v1 | Commerce | Báo hủy đơn để Payment kiểm tra phiên chưa dùng. |
| event.order.expired.v1 | Commerce | Báo hết hạn giữ để Payment kiểm tra phiên chưa dùng. |
| event.order.payment-result.v1 | Commerce | Trả kết quả áp dụng từng khoản thu cho Payment. |

#### Thanh toán, vé và đối soát

| Chủ đề Kafka | Bên phát | Tác dụng chính |
| --- | --- | --- |
| payment.payment.succeeded.v1 | Payment | Đề nghị Commerce đối chiếu khoản thu với đơn. |
| payment.payment.failed.v1 | Payment | Kết thúc lần thử thất bại còn chờ. |
| payment.payment.expired.v1 | Payment | Báo phiên chưa dùng đã đóng để Commerce cập nhật lần thử. |
| payment.payment.refunded.v1 | Payment | Cập nhật khoản hoàn và trạng thái thanh toán. |
| payment.payment.exception-opened.v1 | Payment | Ghi nhận hồ sơ ngoại lệ mới. |
| payment.payment.financial-updated.v1 | Payment | Cập nhật sổ tiền cho Finance và báo cáo. |
| ticket.ticket.issued.v1 | Admission | Bổ sung vé vào danh sách tham dự. |
| ticket.ticket.voided.v1 | Admission | Cập nhật vé đã bị vô hiệu hóa. |
| ticket.admission.checked-in.v1 | Admission | Ghi nhận lượt vào cửa thành công. |
| ticket.order.ready.v1 | Admission | Xếp thư báo vé để kiểm tra lại trước khi gửi. |
| ticket.order.cancelled.v1 | Admission | Xếp thư báo hủy theo đơn. |
| finance.settlement.updated.v1 | Finance | Cập nhật trạng thái và bản chụp đợt đối soát. |
| finance.settlement.completed.v1 | Finance | Ghi nhận đối soát đã hoàn tất. |

## Chương 3. Thiết kế hệ thống bằng UML

### 3.1. Biểu đồ ca sử dụng

Khách truy cập có thể tìm sự kiện công khai. Khi đặt vé, hệ thống xác minh tài khoản người mua. Quyền của nhà tổ chức và nhân viên phụ thuộc vào tổ chức, vai trò và sự kiện được giao.

![Hình 3.1 Ca sử dụng chính theo tác nhân](technical-system-assets/platform-use-cases.png)

**Ca sử dụng đặt vé.** Người mua chọn hạng, số lượng và chấp thuận điều khoản. Sự kiện phải đang mở bán và còn đủ số lượng. Nếu giá thay đổi, hệ thống yêu cầu xác nhận lại. Khi thành công, khách nhận mã đơn và thời điểm hết hạn giữ vé.

### 3.2. Biểu đồ lớp xử lý đơn

OrderController, OrderExpiry và OrderPaymentListener gọi OrderService từ ba điểm vào lần lượt là HTTP, bộ lập lịch và Kafka. Hình thể hiện các thuộc tính, phương thức và quan hệ tham chiếu chính. Dấu cộng chỉ thành viên công khai, dấu trừ chỉ thành viên riêng.

![Hình 3.2 Các lớp phối hợp xử lý đơn trong Event Commerce](technical-system-assets/order-classes.png)

OrderService quyết định khi nào được thay đổi đơn. OrderRepository khóa sự kiện trước khi khóa đơn. InventoryService điều chỉnh số lượng theo từng hạng. OrderFacts ghi lịch sử và thông điệp cùng giao dịch với thay đổi trạng thái.

### 3.3. Biểu đồ hoạt động

Luồng chính đi từ tạo sự kiện đến hoàn tất đối soát. Việc xác nhận đơn, phát vé và ghi nhận khách vào cửa có điều kiện thành công riêng.

![Hình 3.3 Hoạt động từ tổ chức sự kiện đến đối soát](technical-system-assets/business-journey.png)

### 3.4. Biểu đồ trạng thái

#### Vòng đời sự kiện

Nhà tổ chức khởi tạo bản nháp và gửi duyệt. Sau khi được duyệt, nhà tổ chức chủ động công bố sự kiện. Việc chuyển sang đang diễn ra và kết thúc phụ thuộc vào lịch sự kiện.

![Hình 3.4 Trạng thái sự kiện và điều kiện hủy](technical-system-assets/event-lifecycle.png)

Cờ `cancellation_pending` chặn bán mới và dừng cập nhật vòng đời trong khi Commerce chờ Admission đóng cổng. Sau khi hoàn tất, Commerce ghi trạng thái CANCELLED và xóa cờ.

#### Vòng đời đơn và phân bổ tồn kho

Sau một lần thử FAILED, đơn còn hạn có thể vẫn ở PENDING_PAYMENT và phân bổ vẫn ở ACTIVE.

![Hình 3.5 Trạng thái đơn và phân bổ tồn kho](technical-system-assets/order-lifecycle.png)

Đơn miễn phí cần khách xác nhận. Đơn hỗn hợp cần thanh toán đủ các dòng trả phí để được phát hành cả vé miễn phí và vé trả phí.

#### Vòng đời phát hành và sử dụng vé

Admission tạo một vé có mã riêng cho mỗi đơn vị trên dòng đơn đã xác nhận.

![Hình 3.6 Từ nghĩa vụ phát hành đến trạng thái từng vé](technical-system-assets/ticket-lifecycle.png)

### 3.5. Biểu đồ tuần tự đăng nhập và công bố sự kiện

Mũi tên liền biểu diễn yêu cầu, nét đứt biểu diễn phản hồi. Mũi tên đầu hở qua Kafka chỉ thông điệp bất đồng bộ. Khung alt mô tả các nhánh lựa chọn, opt chỉ thao tác có điều kiện và par biểu diễn các luồng có thể chạy độc lập. Số thứ tự dùng để tra cứu bước trên hình. Các hình lược bớt việc chuyển tiếp qua Gateway.

#### Đăng nhập và kiểm tra quyền

Identity kiểm tra mật khẩu, lưu phiên làm mới và trả access token cùng cookie. Dịch vụ nhận yêu cầu kiểm tra chữ ký JWT và hỏi Identity về trạng thái tài khoản, phiên hiện hành.

![Hình 3.7 Đăng nhập và truy cập tài nguyên được bảo vệ](technical-system-assets/auth-sequence.png)

#### Duyệt và công bố sự kiện

Yêu cầu gửi duyệt phải có lịch, địa điểm, sức chứa, điều khoản và hạng vé hợp lệ. Quản trị viên gửi `If-Match` khi duyệt hoặc từ chối. Khi từ chối, quản trị viên phải nêu lý do.

![Hình 3.8 Duyệt, công bố và cập nhật danh sách sự kiện](technical-system-assets/publish-sequence.png)

Commerce ghi trạng thái, phiên bản, lịch sử và outbox. Sau khi công bố, Discovery nhận thông điệp qua Kafka và cập nhật dữ liệu công khai nếu phiên bản mới hơn. Bản được duyệt nhưng chưa công bố vẫn nằm ngoài kết quả tìm kiếm.

### 3.6. Biểu đồ tuần tự đặt vé và thanh toán

#### Giữ vé và tạo đơn

Giao dịch `reserve` bắt đầu trước khi kiểm tra khách và khóa yêu cầu. Commerce gộp số lượng theo hạng rồi so khớp nội dung đã gửi. Chỉ yêu cầu mới đi tiếp đến bước khóa sự kiện.

![Hình 3.9 Giữ vé và tạo đơn với báo phí từ Finance](technical-system-assets/reservation-sequence.png)

Finance ghi báo phí trong giao dịch riêng. Commerce lưu bản chụp phí vào `orders.commission_snapshot` cùng đơn và tồn kho. Khi tạo đơn thất bại, Commerce hoàn tác cả số lượng đã giữ. Gửi lại cùng khóa và nội dung của một đơn đã tạo sẽ trả về đơn đó với hạn ban đầu.

#### Khởi tạo và chọn phương thức thanh toán

Payment đọc đơn, xin claim từ Commerce rồi tạo lần thử và phiên mô phỏng. API tạo lần thử trả về `Attempt`. Giao diện dùng mã vừa nhận để đọc `CheckoutSession` trước khi chọn QR hoặc thẻ.

![Hình 3.10 Tạo lần thử, đọc phiên và chọn phương thức](technical-system-assets/payment-sequence.png)

Hạn giữ là `capturedAt` cộng 600 giây. Khi đơn đủ điều kiện, hạn thanh toán là thời điểm sớm hơn giữa hạn giữ và giờ bắt đầu sự kiện. Payment kiểm tra lại `activeAttemptId` và thời gian còn lại trước khi chọn phương thức. Hạn của QR hoặc thẻ còn phụ thuộc cấu hình và bị giới hạn bởi hạn thanh toán.

#### Xác minh biên nhận

Trong môi trường mô phỏng, worker hoặc tác vụ truy vấn gọi `MockProvider.deliver`. Phương thức này gọi trực tiếp `ReceiptService.receive`. Đường webhook cũng dùng phương thức tiếp nhận đó.

![Hình 3.11 Xác minh biên nhận và đối chiếu giao dịch](technical-system-assets/receipt-sequence.png)

Payment xác minh HMAC trên nội dung gốc, nhà cung cấp, đơn vị nhận tiền và độ lệch thời gian giao tối đa 300 giây. Mã `deliveryId` nhận diện lần giao. Bộ ba nhà cung cấp, đơn vị nhận và mã tham chiếu giúp phát hiện cùng khoản thu xuất hiện trong nhiều lần giao.

#### Áp dụng khoản thu vào đơn

Commerce khóa sự kiện rồi khóa đơn, ghi inbox, kiểm tra claim và xử lý hết hạn trước khi áp dụng khoản thu. Với một thông điệp mới thiếu claim hợp lệ, giao dịch bị hoàn tác và listener chưa xác nhận xử lý.

![Hình 3.12 Áp dụng bằng chứng thanh toán thành công](technical-system-assets/confirmation-sequence.png)

Commerce chỉ phát `event.order.payment-result.v1` khi xử lý lần đầu một khoản SUCCESS theo `paymentId`. Với APPLIED, Commerce còn ghi `event.order.confirmed.v1` để phát vé. Sau commit, thao tác ACK của listener và công việc phát outbox tiến hành độc lập.

#### Các kết quả thanh toán và tác động đến đơn

| Trường hợp | Đơn và tồn kho | Khoản thu hoặc lần thử |
| --- | --- | --- |
| Đúng số tiền, đơn và sự kiện đủ điều kiện | CONFIRMED, chuyển phần giữ sang đã bán một lần. | APPLIED. |
| Thử thanh toán thất bại | Giữ vé đến hạn cũ. Có thể thử lại nếu đủ điều kiện. | FAILED kết thúc lần thử đang chờ. |
| Hết hạn phiên chưa sử dụng | Trả phần giữ còn ACTIVE khi đơn hết hạn. | EXPIRED đóng claim còn chờ. |
| Chưa rõ kết quả | Chặn lần thử mới khi đang chờ. Đơn vẫn có thể hết hạn. | Truy vấn lại nhà cung cấp. |
| Giao lặp | Bảo toàn kết quả và số vé đã bán. | Nhận diện biên nhận, thông điệp hoặc khoản thu cũ. |
| Sai số tiền hoặc tiền tệ | Từ chối xác nhận đơn. | AMOUNT_MISMATCH. |
| Thu thêm cho đơn đã xác nhận | Giữ số vé đã phát. | DUPLICATE_COLLECTION. |
| Thu đúng tiền sau khi đơn hết hạn | Giữ nguyên lượng vé đã trả. | LATE_SUCCESS. |
| Sự kiện đã hủy hoặc hết điều kiện | Không chuyển sang đã bán. | EVENT_CANCELLED hoặc EVENT_UNAVAILABLE. |
| Đã hoàn | Xét lại các khoản thu và claim còn lại. | REFUNDED theo bằng chứng hoàn tiền. |

Nếu lịch trả kết quả rơi vào hoặc sau hạn thanh toán QR hay thẻ, Payment mô phỏng kết quả FAILED. Với phiên chưa dùng, `MockProvider.query` có thể gọi `closeUnused` khi hết hạn giữ, trước cả tin từ Commerce. Để ghi EXPIRED, phiên phải còn chờ, chưa có phương thức, kịch bản, lịch trả kết quả, dấu vết thu tiền, biên nhận hay giao dịch.

#### Trả vé sau khi hết hạn giữ

Mỗi lượt, OrderExpiry chọn tối đa 100 đơn đến hạn hoặc thuộc sự kiện đã hủy. Mặc định, tác vụ chờ ba giây sau mỗi lượt. Commerce cũng kiểm tra hạn khi khách mở chi tiết đơn và khi xử lý kết quả thanh toán.

![Hình 3.13 Trả tồn kho và kiểm tra phiên thanh toán chưa dùng](technical-system-assets/release-sequence.png)

Ở Hình 2.10, giữ hai vé làm số vé khả dụng giảm từ 60 xuống 58. Khi hết hạn, `InventoryService.close` khóa phân bổ ACTIVE, giảm `reserved` đi hai, giữ nguyên `sold` và ghi EXPIRED. Số vé khả dụng trở lại 60.

Vé được trả khi giao dịch ở bước 07 hoàn tất. Ở bước 14, Commerce đóng claim còn chờ và chỉ sửa `payment_status` nếu đúng lần thử hiện tại đang PENDING. Khi khách hủy hợp lệ, đơn chuyển sang CANCELLED và phân bổ sang RELEASED.

### 3.7. Biểu đồ tuần tự phát hành, soát vé và hủy sự kiện

#### Phát hành từng vé

Admission ghi inbox và nghĩa vụ phát hành trong giao dịch tiếp nhận. Worker xử lý phần việc đã lưu bằng một giao dịch khác. Nếu nguồn dữ liệu gián đoạn, nghĩa vụ vẫn ở trạng thái PENDING để thử lại.

![Hình 3.14 Tiếp nhận đơn và phát hành vé theo từng dòng](technical-system-assets/issuance-sequence.png)

Worker đối chiếu đơn và sự kiện, khóa cổng rồi khóa nghĩa vụ. Với mỗi vé mới, Admission ghi một bản ghi outbox. Khi hoàn tất toàn bộ đơn, Admission chuyển nghĩa vụ sang READY. Publisher đọc các bản ghi đã commit để phát qua Kafka.

#### Thông báo cho người mua

Notification lưu công việc gửi thư trước khi xác nhận thông điệp. Trước lúc gửi thư READY, TicketMailWorker kiểm tra lại quyền sử dụng vé tại Admission. Điều kiện gồm nghĩa vụ READY, cổng OPEN, sự kiện chưa kết thúc và còn ít nhất một vé ISSUED.

![Hình 3.15 Kiểm tra hiệu lực trước khi gửi thư báo vé](technical-system-assets/notification-sequence.png)

Thư dẫn người mua về trang đơn hàng. Nếu vé đã hết hiệu lực, worker ghi `skipped_at` cho thư READY. Với thư hủy, worker dùng tên sự kiện đã lưu, tra lại từ đơn khi thông điệp cũ thiếu tên. Worker thử lại các công việc còn chờ sau lỗi SMTP.

#### Soát vé tại cổng

Cả quét QR và xác nhận thủ công đều bắt đầu giao dịch trước khi kiểm tra quyền. Organization đối chiếu sự kiện để xác định phân công. Sau đó Admission kiểm tra dấu vết yêu cầu trước khi trực tiếp đọc sự kiện cho một lượt mới.

![Hình 3.16 Soát vé, gửi lại yêu cầu và từ chối vé đã dùng](technical-system-assets/admission-sequence.png)

Cùng khóa và nội dung sẽ trả lại quyết định ban đầu, kể cả khi bị từ chối. Đổi nội dung nhưng giữ khóa cũ dẫn đến HTTP 409. Quét vé đã dùng bằng khóa mới trả ALREADY_USED. Tra cứu theo `ticketId` cần thêm lệnh xác nhận để ghi lượt vào cửa.

#### Hủy sự kiện khi còn đơn và vé

Commerce chặn bán, hủy đơn PENDING_PAYMENT và trả vé đang giữ. Sau khi lưu yêu cầu hủy, Commerce gọi Admission đóng cổng.

![Hình 3.17 Đóng cổng và phục hồi yêu cầu hủy sự kiện](technical-system-assets/cancellation-sequence.png)

Admission vô hiệu hóa vé ISSUED, dừng phát hành và giữ lịch sử CHECKED_IN. Commerce ghi CANCELLED, đánh dấu EXCEPTION trên đơn đã xác nhận có thu tiền SUCCESS. Payment mở hồ sơ rà soát khi nhận tin hủy.

Khi lỗi, API trả HTTP 503 với mã CANCELLATION_PENDING. Hệ thống tiếp tục chặn bán và thử lại từ bước đóng cổng.

### 3.8. Biểu đồ tuần tự đối soát

#### Lập yêu cầu và bắt đầu xử lý

Thành viên có quyền FINANCE yêu cầu đối soát. Finance kiểm tra tổ chức, đích nhận, sự kiện COMPLETED, số tiền và các ngoại lệ qua Organization, Commerce và Payment.

![Hình 3.18 Lập đợt đối soát và chuyển sang xử lý](technical-system-assets/settlement-sequence.png)

Admin gọi `process` với `If-Match` và lý do. Finance kiểm tra lại số tiền, đích nhận rồi chuyển PENDING sang PROCESSING. Gọi `settle` ngay ở PENDING trả HTTP 409 với mã INVALID_SETTLEMENT_STATE.

#### Ghi bằng chứng và hoàn tất đối soát

Phí phần trăm được làm tròn HALF_UP trên từng vé, tối đa bằng giá vé. Hai vé giá 100.000 VND với mức phí 5% tạo doanh số 200.000 VND. Nếu phí cổng đã đối chiếu bằng 0 và không có khoản hoàn, số tiền chi trả là 200.000 − 10.000 = 190.000 VND.

![Hình 3.19 Ghi bằng chứng, xác minh và chốt đối soát](technical-system-assets/settlement-completion-sequence.png)

#### Phục hồi và kiểm soát chi trả

Admin gửi PAID kèm mã tham chiếu nếu số tiền dương, hoặc NO_TRANSFER nếu số tiền bằng 0. Finance đối chiếu số tiền và thời điểm chi. Giao dịch `prepare` lưu quyết định cùng `transfer_status` bằng UNKNOWN. Trong giao dịch `complete`, Finance yêu cầu Payment xác minh sổ tiền. Khi cần cấp xác nhận mới, Payment đối chiếu đích nhận với Organization.

| Tình trạng đợt đối soát | Lệnh hoặc kết quả | Cách xử lý |
| --- | --- | --- |
| Chưa chi, cần đổi đích nhận | `refresh-destination` | Chỉ cập nhật ở PENDING hoặc FAILED, khi chưa có quyết định và trạng thái chi là NOT_STARTED hoặc NOT_PAID. |
| PROCESSING, chưa có quyết định | `unknown` | Giữ PROCESSING, ghi UNKNOWN và tiếp tục xác minh. |
| Xác định chưa trả, chưa có quyết định ở PROCESSING | `fail` | Ghi FAILED và NOT_PAID. Admin có thể gọi lại `process`. |
| Đã lưu quyết định, `complete` gặp ApiException | HTTP 202 cùng `pendingReason` | SettlementRecovery thử lại với chính quyết định đã lưu. |
| Gửi lại bằng chứng | `settle` | Chấp nhận cùng nội dung. Nếu khác, trả HTTP 409 với mã IDEMPOTENCY_CONFLICT. |
| Xác minh thành công | HTTP 200 | Ghi SETTLED, lưu xác nhận, lịch sử và thông điệp trong một giao dịch. |

Hoàn đủ khoản đã áp dụng mới đảo toàn bộ phí tương ứng. Khoản hoàn cho giao dịch thu dư hoặc đến muộn không làm giảm phí của giao dịch bán vé hợp lệ. Khi thiếu bản chụp phí hay bằng chứng phí cổng, hệ thống cần bổ sung dữ liệu trước lúc chi trả.

## Chương 4. Áp dụng mẫu thiết kế

### 4.1. Builder và Adapter khi tích hợp dịch vụ

#### Builder xây dựng HTTP client

Commerce cần một HTTP client có địa chỉ Finance và thời gian chờ phù hợp với thao tác giữ vé. Trong hàm tạo của CommissionClient, đối tượng tạo yêu cầu được đặt hạn kết nối hai giây và hạn đọc ba giây. Chuỗi lệnh dưới đây tạo client để những lần báo phí tiếp theo dùng lại.

```java
this.client = RestClient.builder()
    .baseUrl(baseUrl)
    .requestFactory(factory)
    .build();
```

Builder tập trung phần cấu hình tại thời điểm khởi tạo. Phương thức `quote` chỉ cần truyền mã đơn và các dòng vé. Thời hạn chờ của client giới hạn thời gian đợi phản hồi, còn trạng thái báo phí phía Finance cần được xác định theo mã đơn.

#### Adapter chuyển đổi thông tin xác thực

Spring Security yêu cầu một đối tượng thực hiện giao diện `Converter<Jwt, AbstractAuthenticationToken>`. Lớp CurrentAccountAuthentication của Commerce đảm nhiệm vai trò Adapter. Phương thức `convert` lấy mã người dùng và mã phiên từ JWT, gọi `IdentityClient.sessionState`, rồi chuyển các vai trò hiện hành thành quyền của `JwtAuthenticationToken`.

Khi tài khoản bị khóa, phiên bị thu hồi hoặc Identity không xác minh được phiên, bộ chuyển đổi trả lỗi xác thực. Các controller nhận danh tính theo kiểu dữ liệu của Spring Security. Việc tra cứu trực tiếp giúp áp dụng thay đổi quyền sớm, đồng thời khiến yêu cầu phụ thuộc vào khả năng đáp ứng của Identity.

### 4.2. Chain of Responsibility trong chuỗi bộ lọc

Identity dùng CookieOriginFilter để kiểm tra nguồn của yêu cầu POST đến `/auth/refresh` và `/auth/logout`. Bộ lọc được đăng ký trước UsernamePasswordAuthenticationFilter. Tùy kết quả, nó có thể kết thúc yêu cầu hoặc chuyển tiếp cho bộ lọc kế tiếp.

| Đầu vào của bộ lọc | Quyết định | Tác động quan sát được |
| --- | --- | --- |
| POST làm mới phiên hoặc đăng xuất, thiếu Origin hoặc Origin ngoài danh sách | Dừng chuỗi xử lý. | HTTP 403 và mã ORIGIN_NOT_ALLOWED. |
| POST làm mới phiên hoặc đăng xuất từ Origin hợp lệ | Gọi chain.doFilter. | Các bước sau tiếp tục xác minh phiên. |
| Yêu cầu khác | Chuyển tiếp. | Áp dụng các quy tắc tương ứng của chuỗi bảo mật. |

Cách tổ chức này cho phép dùng chung quy tắc nguồn truy cập cho nhiều thao tác. Thứ tự bộ lọc trở thành một phần của hành vi cần kiểm thử. Chuyển tiếp qua bộ lọc đầu vẫn để các bước sau quyết định quyền truy cập.

### 4.3. Repository và lớp dịch vụ trong xử lý đơn

OrderService tiếp nhận ba loại tác nhân gọi thể hiện ở Hình 3.2. Lệnh đặt vé đến từ HTTP, bằng chứng thu tiền đến từ Kafka và yêu cầu hết hạn đến từ bộ lập lịch. Cả ba luồng cần đọc cùng một mô hình đơn và tuân theo thứ tự khóa nhất quán.

| Thành phần | Trách nhiệm khi xử lý đơn |
| --- | --- |
| OrderService | Chọn nhánh nghiệp vụ, kiểm tra điều kiện và xác định ranh giới giao dịch. |
| OrderRepository | Đọc đơn và dòng đơn, khóa sự kiện rồi khóa đơn khi cần cập nhật. |
| EventRepository | Đọc sự kiện, hạng vé và thực hiện khóa trên bản ghi sự kiện. |
| InventoryService | Tăng số giữ hoặc đóng phân bổ theo trạng thái đích. |
| OrderFacts | Ghi lịch sử và thông điệp cần phát sau commit. |

Khi khoản thu đến đúng lúc tác vụ hết hạn chạy, cả hai luồng gọi `OrderRepository.lock`. Luồng lấy khóa sau đọc lại trạng thái đã cập nhật. Commerce chỉ đóng phân bổ ACTIVE một lần. OrderService vẫn dùng JdbcTemplate trực tiếp để lưu yêu cầu và cập nhật trạng thái đơn.

**Điều kiện hủy đơn.** OrderRepository tính `canCancel` cho đơn PENDING_PAYMENT còn hạn thanh toán, khi sự kiện PUBLISHED và chưa chờ hủy. Trạng thái thanh toán phải là NONE, FAILED hoặc REFUNDED. Khi có lần thử PENDING, hệ thống từ chối hủy để chờ đối chiếu. Tác vụ hết hạn vẫn có thể trả vé khi đến `expiresAt`.

### 4.4. Transactional Outbox và Idempotent Consumer

Nếu chỉ ghi dữ liệu rồi gửi Kafka, tiến trình có thể dừng giữa hai bước. Commerce giải quyết bằng cách ghi thay đổi sự kiện và bản tin outbox trong cùng giao dịch. EventOutboxPublisher đọc các dòng đã commit và dùng lại mã thông điệp khi gửi lại.

![Hình 4.1 Outbox, inbox và hai nhánh xác nhận độc lập](technical-system-assets/outbox-sequence.png)

**Bên phát.** Publisher dùng `FOR UPDATE SKIP LOCKED` để lấy tối đa 10 dòng đến hạn. Sau khi Kafka xác nhận, publisher ghi `published_at`. Nếu gửi lỗi, nó hẹn lại sau 10 giây. Tiến trình có thể dừng sau khi Kafka nhận thông điệp nhưng trước khi lưu dấu đã gửi.

**Bên nhận.** Discovery ghi inbox, so sánh phiên bản và cập nhật dữ liệu đọc trong một giao dịch. Nếu nhận lại cùng `eventId`, dịch vụ giữ kết quả cũ. Nếu một thông điệp khác có phiên bản thực thể thấp hơn, nó cũng không ghi đè dữ liệu mới. Listener xác nhận sau commit. Khi việc xử lý liên tục thất bại, hệ thống thử lại có giới hạn rồi chuyển sang DLT. Nếu ghi DLT thất bại, thông điệp vẫn cần xử lý.

### 4.5. Mô hình đọc riêng cho tìm kiếm và báo cáo

Commerce quyết định thay đổi sự kiện, hạng vé và đơn. Discovery tạo mô hình đọc phục vụ tìm kiếm và báo cáo. Việc tách lệnh ghi và truy vấn (CQRS) giúp tối ưu dữ liệu cho từng giao diện. Đổi lại, mô hình đọc có thể chậm hơn dữ liệu gốc.

Chẳng hạn, trang tìm kiếm có thể vừa hiển thị một vé còn lại trong lúc người khác hoàn tất đặt vé. Khi nhận yêu cầu mới, Commerce khóa sự kiện và kiểm tra tồn kho hiện hành. Màn hình tìm kiếm được cập nhật khi Discovery nhận phiên bản mới.

Dashboard và CSV dùng chung `snapshotId`, bộ lọc, múi giờ và khoảng thời gian [from, to). Doanh số căn cứ thời điểm xác nhận đơn, dòng tiền căn cứ thời điểm thu hoặc hoàn, đối soát căn cứ thời điểm hoàn tất, còn lượt tham dự căn cứ thời điểm vào cửa. Khoản chưa gắn với sự kiện chỉ xuất hiện trong dòng tiền toàn nền tảng.

## Chương 5. Cài đặt, kiểm thử và demo

### 5.1. Cài đặt và khởi chạy

Máy phát triển cần Java 21, Node.js 20, npm, Python 3, GNU Make và Docker Compose. Dự án đã có Gradle Wrapper. Sau khi khởi động Docker, chạy hai lệnh tại thư mục gốc.

```sh
make dev
make status
```

Lệnh `make dev` khởi động năm thành phần hạ tầng, cài gói giao diện khi cần, xây dựng mười ứng dụng Spring Boot và bốn cổng Angular. Trình khởi chạy thiết lập các URL, khóa và thông tin thử nghiệm, quản lý tiến trình và kiểm tra khả năng tiếp nhận yêu cầu.

![Hình 5.1 Các tiến trình và hạ tầng của dev và validation](technical-system-assets/local-deployment.png)

Truy cập `http://localhost:14200/` cho khách hàng. Ba đường dẫn `/org/`, `/admin/` và `/staff/` mở giao diện nhà tổ chức, quản trị viên và nhân viên soát vé. Trình khởi chạy tạo thông tin đăng nhập quản trị ở `.runtime/dev/credentials.json`. Hộp thư kiểm thử MailHog dùng cổng 18025.

Dùng `make stop` để dừng và giữ dữ liệu, `make start` để chạy lại bản đã xây dựng, `make dev` sau khi sửa mã nguồn. Hai dự án Compose dev và validation có cơ sở dữ liệu riêng nhưng dùng chung cổng máy chủ nên cần chạy luân phiên.

#### Cổng dịch vụ và hạ tầng

| Thành phần | Mặc định khi chạy riêng | Dev và validation |
| --- | --- | --- |
| Frontend chung | 14200 | 14200 |
| API Gateway | 8080 | 18080 |
| Identity | 8081 | 18081 |
| Organization | 8082 | 18082 |
| Commerce | 8083 | 18083 |
| Discovery | 8084 | 18084 |
| Payment | 8087 | 18085 |
| Notification | 8086 | 18086 |
| Ticket Admission | 8088 | 18087 |
| Finance | 8089 | 18088 |
| Admin Operations | 8090 | 18089 |
| PostgreSQL và Kafka | 5432 và 9092 | 15432 và 19092 |
| MinIO API và console | 9000 và 9001 | 19000 và 19001 |
| MailHog SMTP và web | 1025 và 8025 | 11025 và 18025 |
| Redis | 6379 | 16379 |

Cấu hình `infra/local` có thêm Schema Registry tại cổng 8085. Khi chạy riêng, Notification mặc định gọi Admission ở 8087 trong khi Admission lắng nghe ở 8088. Cần đặt `ADMISSION_SERVICE_URL` trỏ đúng dịch vụ. Trình khởi chạy dev và validation đã đặt cổng 18087.

#### Khởi chạy riêng môi trường kiểm thử

Các lệnh dưới đây chuẩn bị backend, frontend và môi trường validation tại thư mục gốc. Kiểm thử giao diện đơn vị dùng ChromeHeadless.

```sh
./backend/gradlew -p backend test bootJar
npm --prefix frontend ci
npm --prefix frontend run test:unit
npm --prefix frontend run build:all
docker compose -f infra/validation/docker-compose.yml up -d --wait
python3 scripts/run-validation.py start
python3 scripts/run-validation.py status
```

Sau khi kiểm thử, `python3 scripts/run-validation.py stop` dừng các tiến trình ứng dụng của môi trường validation. Lệnh `docker compose -f infra/validation/docker-compose.yml stop` dừng các thành phần hạ tầng tương ứng.

### 5.2. Bảo mật và vận hành

#### Xác thực và phân quyền

Dịch vụ xác minh JWT, trạng thái tài khoản và phiên hiện hành trước khi kiểm tra quyền trên tài nguyên. Các API nội bộ yêu cầu `X-Service-Token`.

![Hình 5.2 Các lớp bảo vệ trên đường đi của yêu cầu](technical-system-assets/security-boundaries.png)

#### Thời hạn phiên và liên kết xác minh

Trong môi trường phát triển, access token có hạn 10 phút và phiên làm mới có hạn 30 ngày. Cookie được đặt HttpOnly, SameSite=Lax và cho phép cấu hình Secure. Identity kiểm tra Origin khi làm mới phiên hoặc đăng xuất. Liên kết xác minh email có hạn 24 giờ, liên kết đặt lại mật khẩu có hạn 30 phút và thời gian chờ gửi lại là 60 giây.

#### Bảo vệ dữ liệu và tệp vé

Ảnh PNG hoặc JPEG tối đa 5 MB được kiểm tra nội dung và SHA-256 trước khi sử dụng. Tài liệu tổ chức, tài khoản nhận tiền và vé có quy tắc truy cập riêng. Hệ thống mã hóa thông tin nhận tiền và che số khi hiển thị. Admission lưu giá trị băm để tra cứu mã vé và bản mã để khôi phục QR.

Khi người mua tải PDF, TicketDocuments kiểm tra chủ sở hữu qua `tickets.detail`, tạo nội dung trong bộ nhớ, ghi tệp vào MinIO rồi trả chính mảng byte vừa tạo. Vé CHECKED_IN hoặc VOIDED chỉ hiển thị trạng thái trong PDF. Nếu tạo hoặc lưu tệp lỗi, API trả PDF_UNAVAILABLE và người mua có thể tải lại.

Khóa mã hóa dữ liệu cần được giữ qua các lần khởi động để đọc bản ghi cũ. Identity tạo cặp khóa RSA trong bộ nhớ khi khởi động. Việc quản lý và luân chuyển khóa tập trung còn cần hoàn thiện trước khi đưa hệ thống vào vận hành thực tế.

#### Quan sát và phục hồi tác vụ

Actuator cung cấp tình trạng của từng dịch vụ. Khi một đơn chậm phát vé, có thể lần theo mã đơn từ outbox của Commerce đến inbox, nghĩa vụ phát hành và vé ở Admission. Mỗi bước để lại trạng thái cho tác vụ phục hồi.

| Tình huống | Trạng thái được giữ và hướng xử lý |
| --- | --- |
| Kafka không khả dụng | Giữ bản ghi outbox chưa gửi. Kiểm tra lỗi và số lượng tồn đọng trước khi phát lại. |
| Nội dung bản tin lỗi | Kiểm tra DLT, xác minh dữ liệu trước khi phát lại. Inbox ngăn xử lý trùng. |
| SMTP lỗi | Giữ công việc gửi thư để thử lại, bảo toàn trạng thái đơn và vé. |
| Đã gửi thư nhưng chưa ghi trạng thái | Nếu tiến trình dừng sau khi SMTP nhận thư, lần thử lại có thể gửi trùng cho người nhận. |
| Payment chưa rõ hoặc mất callback | Truy vấn lại nhà cung cấp và xác minh bằng chứng qua ReceiptService. |
| Hủy sự kiện bị gián đoạn | Giữ yêu cầu và cờ cancellation_pending. Tác vụ nền đóng cổng rồi hoàn tất hủy. |
| Phát hành hoặc tạo PDF lỗi | Thử lại nghĩa vụ phát hành hoặc tạo lại PDF theo quyền hiện tại, bảo toàn mã vé. |
| Đối soát quá hạn chờ hoặc UNKNOWN | Giữ đợt đối soát và bằng chứng. Đọc lại hoặc gửi lại cùng quyết định để tránh chi hai lần. |
| Dữ liệu đọc cập nhật chậm | Kiểm tra mốc đồng bộ, con trỏ và lỗi nguồn. Tiếp tục đồng bộ bù sau khi nguồn phục hồi. |

### 5.3. Phương pháp kiểm thử

Kiểm thử đơn vị kiểm tra quy tắc cục bộ. Kiểm thử tích hợp dùng cơ sở dữ liệu để xác minh khóa và tính nguyên tử. Kiểm thử đầu cuối đối chiếu các thao tác từ giao diện qua nhiều dịch vụ.

![Hình 5.3 Các mức kiểm thử và phạm vi bằng chứng](technical-system-assets/test-layers.png)

#### Kiểm thử các rủi ro nghiệp vụ

| Rủi ro cần kiểm tra | Bằng chứng kiểm thử |
| --- | --- |
| Bán vượt vé cuối | OrderIntegrationTest có 100 người mua đồng thời. Phase 6 đồng bộ hai trình duyệt khi gửi lệnh giữ vé. |
| Xác nhận và hết hạn chạy cùng lúc | OrderIntegrationTest kiểm tra bảo toàn số đang giữ và số đã bán. |
| Thanh toán thất bại hoặc đến muộn | OrderIntegrationTest kiểm tra hạn ban đầu khi thử lại và lượng vé đã trả khi thu muộn. |
| Callback lặp hoặc thất bại sau thành công | PaymentIntegrationTest và OrderIntegrationTest kiểm tra kết quả sau khi nhận nhiều biên nhận cho cùng khoản thu. |
| Phát hành trùng | TicketIntegrationTest kiểm tra khóa đơn vị và QR ổn định. |
| Hai nhân viên quét cùng vé | TicketIntegrationTest kiểm tra chỉ một lượt vào cửa được ghi. |
| Hủy đồng thời với phát hành hoặc soát vé | TicketIntegrationTest kiểm tra thứ tự đóng cổng khi hủy. |
| Yêu cầu đối soát hoặc chi trả lặp | SettlementIntegrationTest kiểm tra tính duy nhất của yêu cầu và mã tham chiếu, kể cả khi kết quả chưa rõ. |
| Dashboard và CSV không khớp | ReportingIntegrationTest kiểm tra cùng snapshot dù đơn mới xuất hiện. |
| Gửi thư thất bại | MailDeliveryIntegrationTest và NotificationIntegrationTest kiểm tra việc giữ yêu cầu gửi để thử lại. |

### 5.4. Kết quả kiểm thử

Mỗi dòng ghi nhận một đợt kiểm thử trên máy phát triển. Một ca có thể xuất hiện trong nhiều đợt.

| Hồ sơ và ngày | Kết quả ghi nhận | Phạm vi |
| --- | --- | --- |
| Phase 6, 20/11/2026 | 193 ca backend, 148 ca frontend, bốn bản dựng giao diện và 733 phép kiểm tra trên trình duyệt. | Kiểm thử tích hợp và đầu cuối tại máy phát triển. |
| Bốn vai trò, 21/11/2026 | Đơn 200.000 VND, hai vé, hai lượt vào cửa và đối soát 190.000 VND. | Một kịch bản xuyên suốt dùng dữ liệu mô phỏng. |
| Tạo sự kiện, 21/11/2026 | 196 ca backend, 171 ca frontend, bốn bản dựng, 73 phép kiểm tra Phase 2 và 17 phép kiểm tra phục hồi. | Kiểm chứng thay đổi luồng soạn sự kiện. |
| Hồi quy, 22/12/2026 | 207/207 ca backend, 181/181 ca frontend và 4/4 bản dựng đạt. | Gradle, Angular và bốn cổng giao diện. |
| Trình duyệt và API, 22/12/2026 | 75/75 ca mới đạt 582 phép kiểm tra. 14 luồng có sẵn đạt 2.037 phép kiểm tra. API đạt 4/4 ca. | Playwright, MailHog, camera mô phỏng và đối chiếu khoản thu chưa ánh xạ. |
| Bản làm việc, 24/12/2026 | 207/207 ca backend, 186/186 ca frontend và 4/4 bản dựng đạt. | Gradle, ChromeHeadless và bốn ứng dụng Angular. |

Ngày 24/12, bộ kiểm thử backend có 22 lớp và 207 ca, gồm 33 ca xử lý đơn. Khi chạy chung, tác vụ hết hạn báo hai lỗi kết nối tới cơ sở dữ liệu thử nghiệm sau khi hai nhóm kiểm thử kết thúc. Chạy riêng bốn lớp của Commerce cho kết quả 47/47 ca đạt, không lặp lại hai lỗi trên.

Đợt Playwright ngày 22/12 dùng camera mô phỏng. Khả năng đọc QR trên thiết bị thật cần được đo riêng.

#### Hai ca kiểm thử trên giao diện

Trong ca TIME-QR-AT ngày 22/12/2026, thời gian còn lại sau khi làm tròn là 6 giây, bằng ngưỡng tối thiểu cho QR. Giao diện khóa nút hiển thị mã. API trả HTTP 409. Hệ thống ghi nhận 0 giao dịch và 0 vé.

![Hình 5.4 Chặn thanh toán QR khi thời gian còn lại quá ngắn](technical-system-assets/demo/qr-time-limit.png)

Ca BATCH-UNKNOWN cùng ngày có một đơn đã thanh toán 100.000 VND và một đơn hết hạn còn giao dịch PENDING. Số tiền dự kiến là 95.000 VND. Finance chặn yêu cầu đối soát với lý do PAYMENT_UNKNOWN.

![Hình 5.5 Chặn đối soát khi còn khoản thanh toán chưa rõ kết quả](technical-system-assets/demo/settlement-pending.png)

### 5.5. Demo xuyên suốt bốn vai trò

#### Chuẩn bị dữ liệu

Dùng bốn hồ sơ trình duyệt cho Organizer, Admin, Customer và Staff. Chuẩn bị tài khoản đã xác minh, tổ chức hoạt động, nhân viên thuộc tổ chức và đích nhận đã duyệt theo TC-01 đến TC-07.

Tạo Workshop 20 chỗ, bắt đầu sau một giờ, kéo dài 30 phút. Bán ngay đến trước giờ bắt đầu năm phút. Vé giá 100.000 VND, tối đa bốn vé mỗi đơn. Chọn QR mô phỏng thành công, phí 5% và phí cổng bằng 0.

#### Kịch bản và kết quả mong đợi

| Bước và vai trò | Thao tác | Kết quả cần quan sát |
| --- | --- | --- |
| 1. Organizer | Nhập lịch, địa điểm, điều khoản, ảnh, hạng vé và gửi duyệt. | Sự kiện chờ duyệt. Khách chưa tìm thấy Workshop. |
| 2. Admin và Organizer | Duyệt, công bố sự kiện và phân công Staff. | Khách tìm thấy Workshop. Staff thấy sự kiện được giao. |
| 3. Customer | Chọn hai vé, chấp nhận điều khoản và đặt vé. | Đơn 200.000 VND có hạn giữ. Còn 18 vé khả dụng. |
| 4. Customer | Trả qua QR, mở từng vé và tải PDF. | Đơn CONFIRMED, có hai mã vé riêng cả sau khi tải lại. |
| 5. Staff | Quét vé đầu hai lần. Tra cứu và xác nhận vé sau. | Lượt quét lặp bị từ chối. Tổng cộng hai lượt vào cửa. |
| 6. Organizer | So danh sách tham dự và CSV với báo cáo. | Hai vé đã dùng, tỷ lệ tham dự 100% và tỷ lệ bán 10%. |
| 7. Organizer | Yêu cầu đối soát trước và sau khi sự kiện kết thúc. | Bị chặn khi chưa kết thúc. Đủ điều kiện thì có một đợt PENDING. |
| 8. Admin | Kiểm tra đích, nhập lý do, xử lý và nộp PAID. | PROCESSING rồi SETTLED. Chi một lần 190.000 VND. |

#### Đối chiếu kết quả chi trả

Ở bước 8, dùng mã tham chiếu mô phỏng duy nhất, chẳng hạn `MOCK-SETTLEMENT-PTIT01-001`. Trên hai giao diện Organizer và Admin, đối chiếu doanh số 200.000 VND, tổng phí 10.000 VND và thực nhận 190.000 VND. Tải lại để kiểm tra chỉ có một đợt đối soát. Khi thời gian trình bày ngắn, có thể chuẩn bị sẵn một sự kiện đã kết thúc với cùng dữ liệu để minh họa bước 7 và 8.

#### Demo khi thanh toán bị gián đoạn

Dùng một sự kiện riêng có hai vé còn bán. Đặt cả hai, mở phiên thanh toán rồi rời trang trước khi chọn phương thức. Tài khoản khác kiểm tra cùng hạng vé sẽ thấy hết chỗ. Sau mốc `expiresAt`, mở chi tiết đơn hoặc chờ tác vụ quét. Đơn chuyển EXPIRED. Khi hạng vé vẫn mở bán, tải lại giá hiện hành sẽ thấy cả hai vé khả dụng.

Lặp lại với một lần thử trả về FAILED trước khi hết hạn. Quan sát đơn vẫn chờ thanh toán và còn giữ hai vé. Khách có thể thử lại trong thời gian hợp lệ hoặc hủy đơn khi đủ điều kiện. Khi hủy, kiểm tra đơn CANCELLED và hai vé đã được trả. Hai tình huống này minh họa sự khác nhau giữa kết thúc một lần thử và kết thúc giữ vé.

### 5.6. Đánh giá và hướng phát triển

Trong thử nghiệm mô phỏng 100 người cùng đặt chiếc vé cuối cùng, hệ thống tạo đúng một đơn và báo hết vé cho 99 người còn lại. Khi hai nhân viên quét cùng một mã QR vào cùng thời điểm, hệ thống chỉ ghi nhận một lượt vào cửa.

Commerce khóa bản ghi sự kiện để kiểm soát số vé còn bán. Khóa này vẫn được giữ trong lúc Commerce chờ Finance báo phí. Nếu Finance phản hồi chậm, những người đặt vé cho cùng sự kiện có thể phải chờ lâu hơn dù họ chọn các hạng vé khác nhau.

Nhóm đề xuất thử tải với số người dùng đồng thời tăng dần đến 5.000. Khi đó, cần đo riêng thời gian chờ khóa và thời gian lấy báo phí. Mục tiêu là ít nhất 95% yêu cầu đặt vé hoàn tất trong một giây.

Các thử nghiệm hiện dùng cổng thanh toán, dịch vụ chi trả và camera mô phỏng. Trước khi vận hành, nhóm cần thử giao dịch với nhà cung cấp, kiểm tra khả năng đọc mã QR trên điện thoại tại cổng và diễn tập khôi phục dữ liệu sau sự cố.

## Kết luận

Nhóm đã thiết kế và xây dựng hệ thống bán vé sự kiện trực tuyến, từ khâu tạo sự kiện đến đối soát với nhà tổ chức. Với vé vào cửa chung, hệ thống tự đối chiếu kết quả thanh toán với đơn hàng và phát vé sau khi xác nhận đơn. Nhà tổ chức có thể theo dõi số vé đã bán, số lượt vào cửa và doanh thu sau khi trừ phí.

Trong lần nghiệm thu với bốn vai trò, người mua thanh toán mô phỏng 200.000 VND và nhận hai vé có mã riêng. Nhân viên quét vé thứ nhất hai lần rồi tra cứu và xác nhận vé thứ hai. Hệ thống từ chối lần quét trùng nên báo cáo ghi nhận đúng hai lượt vào cửa. Sau khi trừ 10.000 VND phí nền tảng, doanh thu thuần trên báo cáo khớp với số tiền đối soát là 190.000 VND.

Khi thiết kế quy trình thanh toán, nhóm tách việc ghi nhận khoản thu khỏi việc xác nhận đơn. Chẳng hạn, đến khi nhà cung cấp báo thu tiền thành công, đơn hàng có thể đã hết hạn và người khác đã đặt vé vừa được trả lại. Event Commerce giữ nguyên trạng thái hết hạn của đơn, còn Payment lưu khoản thu và đánh dấu để quản trị viên kiểm tra. Nhờ vậy, hệ thống tránh bán cùng một vé cho hai người và vẫn lưu đủ thông tin để đối chiếu khoản tiền của khách.

Qua quá trình triển khai, nhóm nhận thấy cách xử lý sự cố là một căn cứ để xác định ranh giới giao dịch. Nhóm đặt việc giữ vé và tạo đơn trong cùng một giao dịch tại Event Commerce để khi tạo đơn thất bại, số vé vừa giữ được trả lại ngay. Khi đơn đã được xác nhận, việc phát vé có thể tiếp tục sau gián đoạn. Ticket Admission lưu yêu cầu phát hành và kiểm tra từng vé khi xử lý lại. Nhờ đó, người mua có thể nhận đủ vé mà không phải đặt lại đơn hay thanh toán lần nữa.

## Tài liệu tham khảo

**arc42 Template Overview**\
<https://arc42.org/overview>

**C4 model – Container diagram**\
<https://c4model.com/diagrams/container>

**C4 model – Component diagram**\
<https://c4model.com/diagrams/component>

**C4 model – Dynamic diagram**\
<https://c4model.com/diagrams/dynamic>

**Microsoft Learn – Design interservice communication for microservices**\
<https://learn.microsoft.com/en-us/azure/architecture/microservices/design/interservice-communication>

**AWS Prescriptive Guidance – Transactional outbox pattern**\
<https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html>

**PlantUML – Command line**\
<https://plantuml.com/command-line>

## Phụ lục A. Danh mục bảng dữ liệu

Danh mục gồm 84 bảng thuộc chín lược đồ. Các khóa ngoại liên kết bảng trong cùng lược đồ. Dịch vụ khác tham chiếu dữ liệu qua mã định danh nghiệp vụ.

### Schema identity

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `users` | id, email UNIQUE | Tài khoản, mật khẩu băm, ngôn ngữ và trạng thái. |
| `user_roles` | user_id + role, FK users | Các vai trò của tài khoản. |
| `verification_tokens` | id, token_hash UNIQUE, FK users | Mã xác minh hoặc đặt lại mật khẩu, hạn và thời điểm sử dụng. |
| `refresh_sessions` | id, token_hash UNIQUE, FK users | Nhóm mã làm mới, lần thu hồi và dấu hiệu dùng lại. |
| `security_audit` | id | Lịch sử tác động bảo mật lên tài khoản. |
| `email_deliveries` | id | Nội dung thư xác minh hoặc đặt lại mật khẩu đã mã hóa, số lần gửi. |

### Schema organization

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `organizations` | id | Tổ chức và trạng thái ACTIVE hoặc SUSPENDED. |
| `organizer_applications` | id, tối đa một hồ sơ chờ duyệt mỗi người | Hồ sơ đăng ký, dữ liệu xác minh và quyết định. |
| `organization_members` | organization_id + user_id, FK organizations | Tư cách thành viên và quyền trong từng tổ chức. |
| `verification_documents` | id, object_key UNIQUE | Thông tin tệp xác minh và chủ sở hữu. |
| `organization_audit` | id | Lịch sử hồ sơ, quyền và hoạt động tổ chức. |
| `payout_destinations` | id, organization_id + destination_version UNIQUE | Tài khoản nhận tiền có phiên bản và chi tiết mã hóa. |
| `event_staff_assignments` | id, event_id + user_id UNIQUE | Phân công nhân viên có khóa ngoại ghép tới thành viên. |
| `payout_authorizations` | settlement_id, FK payout_id và organization_id | Xác nhận phiên bản tài khoản nhận tiền cho đợt chi. |
| `notification_outbox` | id | Thông báo chờ dịch vụ Notification tiếp nhận. |

### Schema event_commerce

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `events` | id | Nội dung, lịch, sức chứa, phiên bản và trạng thái sự kiện. |
| `ticket_types` | id, FK events | Giá, hạn mức, số giữ, số bán, lịch bán và giới hạn mỗi đơn. |
| `event_audit` | id, FK events | Thay đổi sự kiện, người thực hiện và lý do. |
| `media_uploads` | id, object_key UNIQUE, FK events | Tệp tải lên, mã băm, hạn và trạng thái sử dụng. |
| `event_outbox` | id | Bản tin và lịch gửi lại. |
| `inventory_allocations` | id, FK events | Giữ vé có thời hạn, dùng chung mã định danh với đơn. |
| `allocation_lines` | allocation_id + ticket_type_id, hai FK | Số lượng giữ và giá lúc đặt theo hạng vé. |
| `allocation_ledger` | allocation_id + transition, FK inventory_allocations | Các lần chuyển trạng thái phân bổ đã ghi nhận. |
| `orders` | id, applied_payment_id UNIQUE, FK events | Chủ đơn, trạng thái, tổng tiền, hạn và phí lúc đặt. |
| `order_items` | id, order_id + ticket_type_id UNIQUE, FK orders | Dòng đơn bất biến và định danh phục vụ phát vé. |
| `order_requests` | actor_id + request_key, FK orders | Mã băm yêu cầu và đơn trả về khi gửi lại. |
| `order_payment_claims` | id, order_id + request_key UNIQUE, FK orders | Lần thử thanh toán được Commerce chấp nhận. |
| `order_payment_effects` | payment_id, FK orders | Kết quả áp dụng duy nhất của khoản thu. |
| `order_inbox` | id | Mã bản tin đã xử lý. |
| `order_audit` | id, FK orders | Lịch sử trạng thái đơn. |
| `cancellation_requests` | event_id, FK events | Yêu cầu đóng cổng, hoàn tất hủy và lịch thử lại. |
| `categories` | id, name và lower(name) UNIQUE | Danh mục có trạng thái để chọn cho sự kiện mới. |
| `category_audit` | id, FK categories | Người sửa hoặc ngừng danh mục và lý do. |
| `notification_outbox` | id | Thông báo chờ gửi. |

### Schema payment

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `attempts` | id | Số tiền, hạn và kết quả lần thử, gồm cả EXPIRED. |
| `mock_sessions` | attempt_id PK và FK, reference UNIQUE, qr_token UNIQUE | Cấu hình, hạn phương thức, mã QR hoặc bốn số thẻ cuối. |
| `receipts` | id | Mã lần giao và mã băm. |
| `transactions` | id, provider + merchant + reference UNIQUE | Khoản thu từ cổng mô phỏng, có thể chưa gắn với đơn. |
| `exceptions` | id, transaction_id UNIQUE và FK | Số tiền cần xử lý, đã hoàn và trạng thái rà soát. |
| `return_evidence` | id, reference UNIQUE, FK exceptions | Mã tham chiếu, số tiền và thời điểm từng lần hoàn mô phỏng. |
| `audit` | id | Nhật ký thanh toán. |
| `inbox` | id | Mã bản tin đã xử lý. |
| `outbox` | id | Bản tin chờ phát. |
| `reconciliation_runs` | id | Lần đối chiếu với nhà cung cấp và số bản ghi đã xét. |
| `mock_config` | key | Cấu hình JSONB cho mô phỏng QR và thẻ. |
| `gateway_reconciliations` | transaction_id PK và FK, provider_reference UNIQUE | Phí cổng thanh toán đã đối chiếu và nguồn bằng chứng. |
| `financial_versions` | event_id | Phiên bản sổ theo sự kiện. |
| `payout_authorizations` | settlement_id | Xác nhận dữ liệu tài chính và đích nhận khi chi trả. |
| `global_financial_state` | singleton = 1, ledger_id UNIQUE | Mã và phiên bản sổ tiền chưa gắn với sự kiện. |

### Schema ticket_admission

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `event_gates` | event_id | Khóa và trạng thái OPEN hoặc FROZEN của sự kiện. |
| `inbox` | id | Mã bản tin đã nhận. |
| `issuance_obligations` | order_id | Đơn đã xác nhận, số vé cần phát và lịch thử lại. |
| `tickets` | id, order_id + item_id + ordinal UNIQUE | Từng vé, mã băm duy nhất, mã QR đã mã hóa và trạng thái. |
| `admissions` | id, ticket_id UNIQUE và FK | Một lượt vào cửa mỗi vé, nhân viên và phương thức. |
| `admission_requests` | actor_id + request_key | Mã băm yêu cầu và kết quả để trả lại khi mất phản hồi. |
| `outbox` | id | Thông điệp về vé và lượt vào cửa chờ phát. |

### Schema finance

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `configuration_gate` | id = 1 | Khóa tuần tự hóa thay đổi cấu hình phí. |
| `commission_configs` | id, effective_at và version UNIQUE | Biểu phí phần trăm hoặc cố định theo thời điểm hiệu lực. |
| `commission_quotes` | order_id | Báo phí và mã băm yêu cầu. |
| `audit` | id | Giá trị trước và sau thay đổi, lý do điều chỉnh. |
| `outbox` | id | Thông điệp đối soát chờ phát. |
| `inbox` | id | Thông điệp tài chính đã xử lý. |
| `settlements` | id, event_id và transfer_reference UNIQUE | Dữ liệu chốt của đợt đối soát, quyết định chi và xác nhận. |
| `settlement_items` | order_id, FK settlements | Mỗi đơn thuộc tối đa một đợt đối soát. |
| `settlement_requests` | actor_id + request_key, FK settlements | Yêu cầu tạo đợt để nhận diện lần gửi lại. |
| `confirmed_orders` | order_id | Đơn đã xác nhận và phiên bản nguồn. |
| `financial_events` | event_id | Sổ tiền mới nhất theo sự kiện. |
| `notification_outbox` | id | Thông báo đối soát đã hoàn tất. |

### Schema discovery

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `projection_versions` | id | Phiên bản chặn bản tin cũ. |
| `inbox` | event_id | Mã bản tin về sự kiện hoặc người tham dự đã xử lý. |
| `public_events` | id | Dữ liệu công khai, số vé bán và thời điểm cập nhật nguồn. |
| `event_attendees` | ticket_id | Người dự theo vé, phiên bản và thông tin vào cửa. |
| `report_inbox` | id | Mã bản tin đã xử lý. |
| `report_entities` | kind + id | Dữ liệu báo cáo theo tổ chức, sự kiện và phiên bản. |
| `report_snapshots` | id | Kết quả, bộ lọc và người tạo. |
| `report_exports` | id, FK report_snapshots | Lần xuất CSV, bản chụp và người thực hiện. |
| `reporting_sources` | source | Tiến độ đồng bộ bù từ Commerce theo con trỏ. |

### Schema notification

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `inbox` | id | Thông điệp đã tiếp nhận thành nghĩa vụ gửi thư. |
| `email_deliveries` | order_id | Thư xác nhận đơn, lịch gửi lại, lúc gửi hoặc bỏ qua. |
| `ticket_deliveries` | order_id + kind | Thư READY hoặc CANCELLED và thời điểm bỏ qua. |
| `operations_deliveries` | obligation_key + user_id | Thư vận hành, người nhận và thời điểm bỏ qua nếu có. |

### Schema admin_audit

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `settings` | key, giới hạn bởi CHECK | Cấu hình reminderLeadHours và supportEmail. |
| `audit_records` | source + id | Bản sao nhật ký, phân biệt theo nguồn và mã. |
| `source_cursors` | source | Tiến độ và lỗi đồng bộ nhật ký. |

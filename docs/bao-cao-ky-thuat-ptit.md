# Thiết kế hệ thống bán vé sự kiện trực tuyến

**Môn học** Kiến trúc và thiết kế phần mềm

**Giảng viên hướng dẫn** Lâm Duy Quý

**Lớp** D23TXCN02-B

| Sinh viên | Mã sinh viên |
| --- | --- |
| Đỗ Thanh Đô | B23DTCN019 |
| Trương Thành Long | B23DTCN031 |
| Phan Việt Dũng | B23DTCN020 |
| Nguyễn Đại Lượng | B23DTCN033 |

## Mở đầu

### Lý do chọn đề tài

Sự phát triển của công nghệ thông tin và thương mại điện tử đã làm thay đổi cách thức tổ chức, quảng bá và phân phối vé cho các sự kiện như chương trình biểu diễn nghệ thuật, hội thảo, triển lãm, lễ hội và các giải đấu thể thao. Người tham dự ngày càng có nhu cầu tìm kiếm thông tin, lựa chọn hạng vé, thanh toán và nhận vé trực tuyến một cách thuận tiện. Đồng thời, các nhà tổ chức cũng cần những công cụ hỗ trợ quản lý sự kiện, theo dõi tình hình bán vé, kiểm soát số lượng người tham dự và đánh giá hiệu quả kinh doanh.

Việc quản lý sự kiện bằng phương pháp thủ công hoặc sử dụng nhiều công cụ riêng lẻ có thể gây khó khăn trong quá trình tổng hợp thông tin, kiểm soát số lượng vé, xác nhận giao dịch và đối chiếu doanh thu. Khi quy mô sự kiện và số lượng người tham gia tăng lên, những hạn chế này càng trở nên rõ rệt. Vì vậy, việc xây dựng một nền tảng tích hợp các nghiệp vụ quản lý và bán vé sự kiện trực tuyến có ý nghĩa thiết thực đối với cả người tham dự và nhà tổ chức.

Về mặt kỹ thuật, hệ thống bán vé sự kiện là một bài toán có nhiều nghiệp vụ liên quan chặt chẽ với nhau, đặt ra các yêu cầu về khả năng xử lý đồng thời, tính nhất quán của dữ liệu, bảo mật thông tin, khả năng phục hồi và mở rộng hệ thống. Đây là cơ sở để nhóm vận dụng những kiến thức đã học về kiến trúc phần mềm, nguyên lý thiết kế và các mẫu thiết kế vào quá trình xây dựng một hệ thống có tính ứng dụng thực tế.

Xuất phát từ những lý do trên, nhóm lựa chọn đề tài **“Thiết kế hệ thống bán vé sự kiện trực tuyến”** cho học phần Kiến trúc và thiết kế phần mềm.

### Mục tiêu

Mục tiêu tổng quát của đề tài là phân tích, thiết kế và xây dựng một nền tảng bán vé sự kiện trực tuyến, kết nối người tham dự với nhà tổ chức, hỗ trợ quản lý xuyên suốt quá trình tổ chức sự kiện, phân phối vé, kiểm soát người tham dự và đối soát tài chính.

Các mục tiêu cụ thể của đề tài bao gồm

- **Quản lý người dùng và phân quyền.** Hỗ trợ đăng ký, đăng nhập, xác thực tài khoản, quản lý thông tin cá nhân, khôi phục mật khẩu và phân quyền truy cập theo vai trò của người dùng.
- **Quản lý nhà tổ chức.** Hỗ trợ đăng ký và xét duyệt hồ sơ nhà tổ chức, quản lý thông tin tổ chức, thành viên, tài khoản nhận tiền và phân công nhân viên theo từng sự kiện.
- **Quản lý sự kiện và hạng vé.** Cho phép nhà tổ chức tạo, cập nhật, gửi duyệt, công bố và hủy sự kiện. Hỗ trợ thiết lập hạng vé, giá bán, số lượng vé, thời gian mở bán và quản lý số lượng vé còn lại.
- **Tìm kiếm và đặt vé trực tuyến.** Cho phép khách hàng khám phá sự kiện, tìm kiếm và lọc theo nhiều tiêu chí, xem thông tin chi tiết, lựa chọn hạng vé, giữ vé tạm thời, tạo đơn hàng và theo dõi lịch sử đặt vé.
- **Quản lý thanh toán và phát hành vé điện tử.** Hỗ trợ xác nhận đơn hàng miễn phí, thanh toán trực tuyến, kiểm tra trạng thái giao dịch, xử lý các trường hợp thanh toán bất thường và tự động phát hành vé điện tử có mã QR. Người mua có thể quản lý vé cá nhân và tải vé dưới định dạng PDF.
- **Kiểm soát người tham dự.** Hỗ trợ nhân viên soát vé bằng cách quét mã QR hoặc tra cứu thủ công, kiểm tra tính hợp lệ của vé, ngăn chặn việc sử dụng vé nhiều lần, lưu lịch sử và thống kê số lượt vào cửa.
- **Quản lý tài chính và báo cáo.** Hỗ trợ tính phí dịch vụ, thống kê số lượng vé bán ra, doanh thu, số tiền thực nhận và tỷ lệ tham dự. Cho phép xuất báo cáo, tạo yêu cầu đối soát và theo dõi quá trình chi trả cho nhà tổ chức.
- **Quản trị và vận hành hệ thống.** Hỗ trợ quản trị viên quản lý người dùng, nhà tổ chức, danh mục sự kiện, kiểm duyệt nội dung, quản lý đơn hàng, giao dịch, cấu hình hệ thống và tra cứu nhật ký hoạt động.
- **Thông báo tự động.** Gửi email xác thực tài khoản, thông báo kết quả xét duyệt, xác nhận đơn hàng, thông báo phát hành vé, nhắc lịch tham dự và thông báo hủy sự kiện.

Về mặt kiến trúc và thiết kế phần mềm, đề tài hướng đến việc xây dựng hệ thống theo kiến trúc vi dịch vụ, phân chia trách nhiệm giữa các thành phần nghiệp vụ và thiết kế cơ chế giao tiếp phù hợp. Nhóm vận dụng các nguyên lý SOLID, các mẫu thiết kế phần mềm và phương pháp mô hình hóa UML nhằm nâng cao khả năng bảo trì, mở rộng, tái sử dụng và đảm bảo tính nhất quán của dữ liệu trong quá trình vận hành.

### Phạm vi

Đề tài tập trung vào việc phân tích yêu cầu, thiết kế kiến trúc, thiết kế cơ sở dữ liệu, xây dựng và kiểm thử hệ thống bán vé sự kiện trực tuyến trên nền tảng web. Hệ thống được xây dựng phục vụ bốn nhóm người dùng chính gồm khách hàng, nhà tổ chức sự kiện, nhân viên soát vé và quản trị viên.

Về phạm vi nghiệp vụ, hệ thống hỗ trợ các hoạt động từ đăng ký và xác minh nhà tổ chức, khởi tạo và kiểm duyệt sự kiện, quản lý hạng vé, mở bán vé, tiếp nhận đơn hàng, thanh toán, phát hành vé điện tử đến kiểm soát người tham dự, thống kê doanh thu và đối soát tài chính sau sự kiện.

Về phạm vi kỹ thuật, nhóm triển khai hệ thống theo kiến trúc vi dịch vụ, sử dụng Angular để xây dựng giao diện người dùng, Spring Boot để phát triển các dịch vụ phía máy chủ, PostgreSQL để lưu trữ dữ liệu và Apache Kafka để trao đổi thông điệp bất đồng bộ giữa các dịch vụ. Hệ thống được triển khai và kiểm thử trong môi trường cục bộ với sự hỗ trợ của Docker.

Trong phạm vi phiên bản hiện tại, mỗi sự kiện được tổ chức tại một địa điểm và trong một khoảng thời gian xác định, có thể bao gồm nhiều hạng vé miễn phí hoặc trả phí theo hình thức vé vào cửa chung. Các giao dịch thanh toán và chi trả cho nhà tổ chức được thực hiện thông qua môi trường mô phỏng.

Các chức năng nâng cao như lựa chọn chỗ ngồi theo sơ đồ, chuyển nhượng và bán lại vé, áp dụng mã giảm giá, hoàn tiền tự động, soát vé ngoại tuyến, tích hợp ngân hàng thực tế và phát triển ứng dụng di động riêng cho Android và iOS nằm ngoài phạm vi của đề tài.

### Phân công công việc

| Họ và tên | Mã sinh viên | Phần việc phụ trách |
| --- | --- | --- |
| Đỗ Thanh Đô | B23DTCN019 | Xử lý thanh toán, đối chiếu khoản thu, tính phí và đối soát với nhà tổ chức. |
| Trương Thành Long | B23DTCN031 | Phát và soát vé, tìm sự kiện, lập báo cáo, xuất CSV, quản lý cấu hình và nhật ký. |
| Phan Việt Dũng | B23DTCN020 | Quản lý sự kiện, hạng vé, tồn kho và đơn hàng. Gửi thư xác nhận, nhắc lịch và báo hủy. |
| Nguyễn Đại Lượng | B23DTCN033 | Xác thực tài khoản, quản lý tổ chức, phân quyền theo sự kiện và định tuyến API. |

*Bảng 0.1 Phân công công việc*

## Danh mục thuật ngữ

| Thuật ngữ | Ý nghĩa trong hệ thống bán vé |
| --- | --- |
| API | Giao diện để phần mềm gửi yêu cầu và nhận kết quả. |
| Bounded context | Phạm vi trong đó một miền nghiệp vụ xác định dữ liệu và quy tắc riêng. |
| Transaction | Giao dịch gồm các thay đổi được ghi hoặc hoàn tác cùng nhau. |
| Allocation | Phần vé giữ tạm cho một đơn, có trạng thái và hạn giữ. |
| Claim thanh toán | Bản ghi tại Commerce gắn mã lần thử với đơn và khóa yêu cầu. Claim trong JWT là một trường thông tin của token. |
| Attempt | Lần thử thanh toán mà Payment quản lý theo mã Commerce cấp. |
| Commit và rollback | Ghi nhận hoặc hoàn tác những thay đổi của giao dịch. |
| Idempotency | Gửi lại cùng yêu cầu vẫn chỉ tạo một tác động nghiệp vụ. |
| Outbox và inbox | Nơi lưu bản tin chờ phát và mã bản tin đã xử lý ở bên nhận. |
| ACK | Tín hiệu xác nhận đã xử lý bản tin. Dịch vụ gửi ACK sau khi giao dịch tiếp nhận hoàn tất. |
| Yêu cầu phát hành | Bản ghi `issuance_obligations` lưu số vé cần phát cho một đơn và tiến độ xử lý. |
| CQRS | Tách mô hình thực hiện lệnh thay đổi dữ liệu khỏi mô hình phục vụ truy vấn. |
| Projection | Bản sao dữ liệu được tổ chức theo nhu cầu truy vấn. |
| Nhất quán cuối cùng | Khi nguồn ngừng thay đổi và các bản tin đã được xử lý, bản sao bắt kịp dữ liệu nguồn. |
| Snapshot | Bản chụp giá, phí hoặc kết quả báo cáo tại một thời điểm. |
| DLT | Chủ đề lưu bản tin vẫn gặp lỗi sau số lần thử lại quy định. |
| PK và FK | Khóa chính và khóa ngoại trong cơ sở dữ liệu. |
| SLO và P95 | Mục tiêu mức dịch vụ và ngưỡng mà 95% số đo không vượt quá. |
| RPO và RTO | Mức mất dữ liệu cho phép theo thời gian và thời gian khôi phục mục tiêu. |
| VND | Đồng Việt Nam. Hệ thống lưu số tiền theo đơn vị đồng. |

*Bảng 0.2 Thuật ngữ sử dụng trong báo cáo*

## Chương 1. Đặc tả bài toán và yêu cầu hệ thống

### 1.1. Bài toán bán vé sự kiện

Một buổi hội thảo còn hai vé. Khách A chọn cả hai và mở trang thanh toán. Trong thời gian chờ, khách B cũng tìm mua. Nếu hệ thống bán ngay cho B, cả hai có thể cùng trả tiền cho hai chỗ cuối. Nếu A bỏ dở mà hệ thống giữ vé mãi, nhà tổ chức lại mất cơ hội bán.

Nhóm giải quyết tình huống này bằng cách giữ vé có thời hạn. Event Commerce (Commerce) theo dõi số vé còn bán, Payment ghi nhận từng khoản thu, còn Ticket Admission (Admission) cấp mã vé sau khi Commerce xác nhận đơn. Khi có sai lệch, nhân viên có thể lần theo mã đơn để đối chiếu.

### 1.2. Tác nhân và phạm vi quyền

| Tác nhân | Chức năng chính | Giới hạn dữ liệu |
| --- | --- | --- |
| Khách truy cập | Tìm và xem sự kiện. | Thông tin đã công bố. |
| Người mua | Chọn vé, xác nhận đơn miễn phí hoặc thanh toán, mở QR và tải PDF. | Đơn và vé thuộc tài khoản của mình. |
| Nhà tổ chức | Nộp hồ sơ, quản lý thành viên, sự kiện, hạng vé và yêu cầu đối soát. | Quyền quản lý và quyền tài chính được cấp riêng theo tổ chức. |
| Nhân viên soát vé | Quét QR hoặc tra cứu và xác nhận thủ công. | Chỉ thao tác trên sự kiện được giao khi tài khoản, tư cách thành viên và phân công còn hiệu lực. |
| Quản trị viên | Duyệt hồ sơ, xử lý ngoại lệ, cấu hình phí, kiểm tra nhật ký và đối soát. | Dịch vụ kiểm tra vai trò quản trị và ghi lại người thực hiện các thay đổi. |

*Bảng 1.1 Tác nhân và phạm vi quyền*

Một người có thể vừa mua vé vừa làm việc cho một tổ chức. Khi người đó mở báo cáo, dịch vụ kiểm tra quyền tài chính tại tổ chức đang chọn. Khi soát vé, hệ thống kiểm tra phân công cho đúng sự kiện.

### 1.3. Yêu cầu chức năng

| Nhóm chức năng | Yêu cầu |
| --- | --- |
| Tài khoản và tổ chức | Người dùng đăng ký, xác minh email và khôi phục mật khẩu. Nhà tổ chức nộp hồ sơ để quản trị viên xét duyệt, sau đó thêm thành viên và đăng ký tài khoản nhận tiền. |
| Sự kiện và tồn kho | Nhà tổ chức lưu nháp, gửi duyệt rồi công bố sự kiện đã được chấp thuận. Họ đặt hạn mức cho từng hạng vé, có thể dừng bán hoặc hủy sự kiện. |
| Tìm và đặt vé | Khách xem giá hiện hành, chọn vé và chấp nhận điều khoản. Sau khi đặt, khách xem được đơn và thời hạn giữ. |
| Thanh toán | Khách dùng QR hoặc thẻ mô phỏng. Khi kết quả chưa rõ, hệ thống đối chiếu lại. Khoản thu sai cần được lưu để xử lý và ghi nhận việc hoàn tiền. |
| Vé và vào cửa | Người mua lấy QR hoặc PDF. Nhân viên quét mã hoặc xác nhận thủ công, tra lịch sử và xem số lượt vào cửa. |
| Tài chính và vận hành | Nhà tổ chức xem báo cáo, xuất CSV và yêu cầu đối soát. Quản trị viên xử lý khoản chi, tra nhật ký và cấu hình giờ nhắc qua email. |

*Bảng 1.2 Yêu cầu chức năng*

### 1.4. Quy tắc nghiệp vụ cốt lõi

**Giữ vé.** Mỗi đơn chỉ chứa vé của một sự kiện. Commerce lưu giá và điều khoản rồi giữ vé theo từng hạng. Thời hạn 10 phút tính từ lúc Finance chốt phí. Khi hai khách cùng đặt chiếc vé cuối, Commerce khóa bản ghi sự kiện để kiểm tra lần lượt từng yêu cầu.

**Xác nhận đơn.** Người mua tự xác nhận đơn miễn phí. Với đơn trả phí, Commerce đối chiếu khoản thu do Payment ghi nhận. Khách có thể thử lại sau lần thanh toán thất bại nếu đơn còn hạn. Quản trị viên rà soát khoản thu thừa hoặc đến muộn.

**Vào cửa.** Mỗi vé cho phép một lượt vào từ hai giờ trước khi sự kiện bắt đầu đến trước giờ kết thúc. Khi hủy sự kiện, hệ thống đóng quyền vào cửa trước khi công bố trạng thái đã hủy và giữ lại lịch sử các vé đã dùng.

**Đối soát.** Sau khi sự kiện kết thúc, nhà tổ chức có thể yêu cầu đối soát một lần. Finance kiểm tra các khoản thu, điều chỉnh, phí và tài khoản nhận tiền. Nếu chưa xác định được kết quả chuyển tiền, người xử lý phải xác minh trước khi tiếp tục.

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

*Bảng 1.3 Yêu cầu phi chức năng*

Các ngưỡng trên là mục tiêu của đặc tả. Thử nghiệm nhiều người cùng đặt chiếc vé cuối kiểm tra xem hệ thống có bán vượt hạn mức hay không. Muốn kết luận về P95, nhóm còn phải đo thời gian đáp ứng ở từng mức tải.

### 1.6. Ca sử dụng đặt vé và xác nhận đơn

Khi đặt hai vé có phí, khách được giữ chỗ đến hạn thanh toán. Hai mã vé chỉ được cấp sau khi hệ thống xác nhận đơn.

| Thành phần | Nội dung |
| --- | --- |
| Tác nhân | Người mua. Nhà cung cấp thanh toán mô phỏng trả kết quả đối với đơn có phí. |
| Tiền điều kiện | Khách đã đăng nhập và xác minh email. Sự kiện công khai, hạng vé đang mở bán. |
| Luồng chính | Khách chọn hạng và số lượng, đọc điều khoản rồi đặt vé. Hệ thống kiểm tra giá, hạn mức, tạo đơn và thông báo hạn giữ. Khách thanh toán. Hệ thống xác minh khoản thu, xác nhận đơn và chuyển yêu cầu phát vé. |
| Đơn miễn phí | Khi tổng tiền bằng 0, khách xác nhận trong hạn giữ. Hệ thống ghi nhận số vé đã bán và chuyển yêu cầu phát vé. |
| Điều kiện thay đổi | Nếu giá thay đổi, khách xem lại trước khi đặt. Nếu một hạng thiếu vé, hệ thống từ chối cả đơn. |
| Mất phản hồi | Khách gửi lại cùng yêu cầu. Nếu đơn đã tạo, khách nhận lại mã đơn và hạn giữ ban đầu. |
| Hết hạn | Hệ thống trả số vé đang giữ. Khoản thu đến muộn được ghi nhận để đối chiếu. Đơn đã hết hạn không được phát vé. |
| Hậu điều kiện | Mỗi vé của đơn đã xác nhận được tính vào số bán một lần. Khách theo dõi tiến độ phát vé bằng mã đơn. |

*Bảng 1.4 Ca sử dụng UC-ORD-01, đặt vé cho một sự kiện*

Bảng 1.5 nêu những tình huống cần kiểm tra khi đặt vé và thanh toán. Mục B.3 trong phụ lục chỉ ra phương thức kiểm thử tương ứng.

| Quy tắc | Thiết kế | Kết quả cần kiểm tra |
| --- | --- | --- |
| BR-05 | Hình 3.11 | Có đúng một người giữ được vé cuối. |
| ORD-R08 | Hình 3.11 | Gửi lại cùng yêu cầu chỉ tạo một đơn. |
| ORD-R07 | Hình 3.7 | Xác nhận lại đơn miễn phí chỉ ghi số đã bán một lần. |
| PAY-R04 | Hình 3.13 | Nhiều lần báo cùng khoản thu chỉ tạo một giao dịch. |
| PAY-R08 | Hình 3.14 | Nếu tiền về muộn, đơn vẫn ở trạng thái hết hạn. Khoản thu được ghi lại để rà soát. |

*Bảng 1.5 Đối chiếu yêu cầu đặt vé với thiết kế*

### 1.7. Ca sử dụng soát vé và truy vết yêu cầu

Máy chủ đã ghi nhận một lượt vào nhưng điện thoại mất kết nối trước khi nhận kết quả. Nhân viên gửi lại yêu cầu để kiểm tra. Màn hình phải hiện giờ vào đã ghi và cho biết đây là kết quả của lần quét trước.

| Thành phần | Nội dung |
| --- | --- |
| Tác nhân và mục đích | Nhân viên soát vé xác nhận quyền vào cửa của khách tại sự kiện được giao. |
| Tiền điều kiện | Nhân viên đã xác minh tài khoản, có phân công còn hiệu lực, thiết bị kết nối được với máy chủ. |
| Luồng chính | Nhân viên chọn sự kiện và quét QR. Hệ thống kiểm tra quyền, đối chiếu vé với sự kiện, giờ mở cổng và trạng thái vé. Nhân viên nhận kết quả kèm giờ vào. |
| Tra cứu thủ công | Nhân viên nhập mã vé, xem kết quả rồi bấm xác nhận. Hệ thống kiểm tra lại vé tại thời điểm xác nhận. |
| Ngoại lệ | Hệ thống từ chối mã sai, vé sai sự kiện, vé đã dùng, vé đã bị vô hiệu hoặc lượt quét ngoài giờ. Nếu mất phản hồi, nhân viên gửi lại cùng yêu cầu. |
| Hậu điều kiện | Khi được chấp nhận, vé chuyển từ ISSUED sang CHECKED_IN. Yêu cầu lặp hoặc bị từ chối không làm tăng số lượt vào. |

*Bảng 1.6 Ca sử dụng UC-CHK-01, xác nhận khách vào cửa*

Sau khi soát vé, nhà tổ chức đối chiếu lượt vào trên báo cáo. Bảng 1.7 nối các yêu cầu từ lúc cấp vé đến khi tra lại dữ liệu vận hành với thiết kế và phép thử ở Phụ lục B.

| Quy tắc | Vị trí thiết kế | Kết quả cần kiểm tra |
| --- | --- | --- |
| ETK-R02 | Hình 3.16 | Xử lý đồng thời vẫn chỉ tạo một vé cho mỗi số thứ tự trên dòng đơn. |
| CHK-R04 | Hình 3.18 | Hai nhân viên cùng quét một vé, lịch sử chỉ tăng một lượt. |
| CHK-R05 | Hình 3.18 | Nhân viên phải bấm xác nhận sau khi tra cứu. |
| CHK-R07 | Hình 3.18 | Gửi lại sau mất phản hồi trả về kết quả cũ. |
| RPT-R13, RPT-R14 | Hình 4.5 | CSV khớp bộ lọc và bản chụp. Người đã mất quyền bị từ chối. |
| ADM-R07 | Bảng 2.11 | Bản sửa dùng phiên bản cũ bị từ chối. Mỗi lần lưu hợp lệ có nhật ký. |

*Bảng 1.7 Quy tắc về vé, báo cáo và vận hành*

## Chương 2. Thiết kế kiến trúc phần mềm

### 2.1. Kiến trúc tổng thể và biểu đồ thành phần UML

Khách hàng, nhà tổ chức, nhân viên soát vé và quản trị viên dùng bốn ứng dụng Angular. Theo mô hình máy khách – máy chủ, mỗi ứng dụng gửi yêu cầu HTTP tới API Gateway. Gateway định tuyến đến tám dịch vụ. Dịch vụ thứ chín, Notification, nhận tin từ Kafka và định kỳ gọi API nội bộ để gửi thư.

![Hình 2.1 Kiến trúc tổng thể hệ thống](technical-system-assets/architecture.png)

Nhóm dùng các góc nhìn của arc42 và C4 để mô tả ứng dụng, dữ liệu và cách các tiến trình trao đổi với nhau. Mỗi dịch vụ có tài khoản và lược đồ PostgreSQL riêng. Khi chạy thử, MinIO lưu tệp và MailHog nhận thư.

#### Phân chia miền nghiệp vụ

Khi tạo đơn thất bại, số vé vừa giữ phải được trả về ngay. Vì vậy nhóm đặt đơn hàng và tồn kho cùng trong Commerce. Payment vẫn cần lưu khoản thu để đối chiếu nếu khách đã chuyển tiền sau khi đơn hết hạn.

![Hình 2.2 Phân chia các miền nghiệp vụ](technical-system-assets/service-boundaries.png)

Admission quản lý quyền sử dụng từng vé. Finance chốt phí và tính số tiền đủ điều kiện chi trả. Identity xác minh người dùng, còn Organization xác định họ được làm gì trong từng tổ chức. Discovery lưu dữ liệu để tra cứu. Admin Operations lưu cấu hình vận hành và tổng hợp nhật ký từ các dịch vụ.

#### Giao diện giữa các thành phần

Hình 2.3 minh họa ba cặp giao diện cần và cung cấp theo ký pháp UML. Phần Kafka thể hiện các hướng trao đổi chính ở Bảng 2.18 và Bảng 2.19.

![Hình 2.3 Biểu đồ thành phần UML của hệ thống bán vé](technical-system-assets/uml-components.png)

Payment hỏi Identity về phiên đăng nhập. Commerce lấy báo phí từ Finance. Admission kiểm tra phân công nhân viên tại Organization.

#### Lựa chọn kiến trúc

Với nhóm bốn người, kiến trúc nguyên khối theo mô-đun (modular monolith) giúp giảm số tiến trình cần cài đặt, theo dõi và xử lý khi lỗi. Các mô-đun có thể gọi nhau trong bộ nhớ. Tuy vậy, khi lượng tìm kiếm tăng ngay trước giờ mở bán, nhóm phải nhân bản cả ứng dụng để tăng năng lực phục vụ truy vấn.

Nhóm chọn vi dịch vụ để có thể tăng riêng số bản sao Discovery và để khâu phát vé tiếp tục sau sự cố mà khách không phải đặt lại đơn. Đổi lại, mỗi lệnh qua mạng đều có thể mất phản hồi. Dữ liệu tìm kiếm cũng có thể chậm hơn tồn kho. Nhóm giới hạn chi phí phối hợp bằng cách giữ đơn hàng và tồn kho cùng trong Commerce.

#### Công nghệ và tổ chức ứng dụng

| Thành phần | Công nghệ | Vai trò |
| --- | --- | --- |
| Frontend | Angular 19.2, TypeScript 5.8, RxJS 7.8 | Giao diện theo vai trò, quản lý phiên và gọi API. |
| API Gateway | Spring Cloud Gateway, BOM 2024.0.1 | Định tuyến HTTP và cấu hình CORS. |
| Backend | Java 21, Spring Boot 3.4.4 | Xử lý nghiệp vụ, phân quyền, giao dịch và tác vụ nền. |
| Dữ liệu | PostgreSQL 16, JPA và JdbcTemplate | Dữ liệu quan hệ, khóa, ràng buộc và truy vấn. |
| Truyền thông | Kafka, thông điệp JSON có phiên bản | Phân phối sự kiện giữa các dịch vụ. |
| Tệp và email | MinIO, SMTP qua MailHog | Lưu đối tượng và gửi thư trong môi trường local. |

*Bảng 2.1 Công nghệ và tổ chức ứng dụng*

Các ứng dụng Angular dùng chung thư viện phiên và kiểu dữ liệu API, quản lý trạng thái bằng signals và RxJS, giữ access token trong bộ nhớ. Môi trường phát triển có Redis và cấu hình Schema Registry. Luồng giữ vé dùng PostgreSQL, còn bản tin Kafka có định dạng JSON.

### 2.2. Giao tiếp và ranh giới giao dịch

Gateway chuyển yêu cầu POST `/api/v1/orders/reservations` đến Commerce. Commerce gọi đồng bộ POST `/internal/commission-quotes` của Finance trước khi lưu đơn. Khâu phát vé dùng kiến trúc hướng sự kiện. Admission nhận tin qua Kafka nên khách có thể thấy đơn đã xác nhận trước khi vé sẵn sàng.

![Hình 2.4 Hai hình thức giao tiếp giữa các dịch vụ](technical-system-assets/communication-patterns.png)

Mỗi dịch vụ tự hoàn tất giao dịch cục bộ. Chẳng hạn, Finance có thể đã lưu báo phí khi Commerce gặp lỗi ghi đơn. Lúc ấy Commerce hoàn tác thay đổi tồn kho và đơn hàng, còn Finance vẫn giữ báo phí để đối chiếu khi có yêu cầu gửi lại.

Nếu khách bỏ dở một đơn đã tạo thành công, Commerce phải trả vé bằng giao dịch mới khi đơn hết hạn hoặc bị hủy (Hình 3.15). Nhóm dùng REST, outbox, inbox và tác vụ thử lại để các dịch vụ cập nhật dần, thay cho giao dịch phân tán hai pha.

Dùng chung máy chủ PostgreSQL giúp nhóm triển khai trên một máy. Sự cố ở máy chủ này có thể ảnh hưởng đến nhiều dịch vụ cùng lúc. Ngay cả khi máy chủ hoạt động bình thường, các yêu cầu đặt vé cùng sự kiện vẫn phải chờ khóa.

### 2.3. Thiết kế các dịch vụ

Trong kiến trúc phân lớp của Commerce, OrderController nhận lệnh đặt vé, OrderService kiểm tra điều kiện và EventRepository khóa sự kiện. Riêng phần ghi đơn, OrderService còn gọi trực tiếp JdbcTemplate. Tác vụ nền và bộ nhận tin Kafka cũng đi qua lớp nghiệp vụ khi cần thay đổi đơn.

![Hình 2.5 Các thành phần xử lý đơn trong Event Commerce](technical-system-assets/commerce-components.png)

Identity và Organization ánh xạ nhiều thực thể bằng JPA. Ở những chỗ cần kiểm soát thứ tự khóa, Commerce, Payment, Admission và Finance dùng JdbcTemplate để thực hiện câu lệnh SQL trong lược đồ của mình.

#### API Gateway

| Yêu cầu đi qua Gateway | Cách định tuyến |
| --- | --- |
| Điểm vào | Bốn ứng dụng gọi chung tiền tố `/api/v1`. Gateway nhận yêu cầu HTTP và áp dụng cấu hình CORS. |
| Thành phần | Spring Cloud Gateway đọc cấu hình tuyến. Từng dịch vụ đích lưu dữ liệu và kiểm tra quyền. |
| Thứ tự tuyến | Tuyến cho lần thử thanh toán và cho vé đứng trước tuyến chung của đơn. Các API nội bộ nằm ngoài danh sách định tuyến công khai. |
| Một đơn, nhiều đích | Xem chi tiết đơn đến Commerce. Đọc trạng thái thanh toán đến Payment. Mở danh sách vé của đơn đến Admission. |
| Mất phản hồi | Giao diện đối chiếu trạng thái hoặc gửi lại theo quy tắc của nghiệp vụ. Gateway chuyển tiếp kết quả từ dịch vụ đích. |

*Bảng 2.2 API Gateway*

![Hình 2.6 Định tuyến các tài nguyên thuộc đơn hàng](technical-system-assets/gateway-routing.png)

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

*Bảng 2.3 Identity Service*

Ví dụ, một khách mở trang đơn hàng ở hai cửa sổ rồi đăng xuất ở cửa sổ thứ nhất. Yêu cầu từ cửa sổ còn lại vẫn mang mã phiên cũ. Hàm `requireSession` kiểm tra tài khoản ACTIVE và tìm phiên cùng họ token còn hiệu lực, chưa dùng hoặc thu hồi. Nếu không còn phiên hợp lệ, khách phải đăng nhập lại.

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

*Bảng 2.4 Organization Service*

![Hình 2.7 Danh tính và phạm vi quyền trên tài nguyên](technical-system-assets/authorization-model.png)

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

*Bảng 2.5 Event Commerce Service*

Hai khách cùng nhấn đặt chiếc vé cuối. Nếu giao dịch thứ nhất ghi đơn thành công, giao dịch thứ hai đọc lại tồn kho bằng 0. Commerce trả lỗi `INSUFFICIENT_INVENTORY`. Nếu giao dịch thứ nhất phải hoàn tác, khách thứ hai vẫn có thể giữ vé.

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

*Bảng 2.6 Payment Service*

Payment có thể dừng đúng lúc Commerce đã cấp mã lần thử nhưng phiên thanh toán chưa kịp ghi. Khi khách thử lại với cùng mã đơn và khóa yêu cầu, Commerce trả lại `attemptId` cũ. Payment bổ sung phiên còn thiếu và giữ hạn thanh toán ban đầu.

#### Ticket Admission Service

| Bước xử lý | Trách nhiệm của Ticket Admission |
| --- | --- |
| Nhận đơn | IssuanceService lưu mã bản tin vào inbox và ghi yêu cầu phát hành vào `issuance_obligations` trong một giao dịch. Sau đó bộ nhận tin mới gửi ACK. |
| Phát từng vé | IssuanceWorker gọi IssuanceService để đối chiếu đơn và sự kiện ở Commerce rồi lấy liên hệ từ Identity. Mỗi bộ `(order_id, item_id, ordinal)` trong `tickets` chỉ có một vé. |
| Giao vé | Chủ đơn xem tiến độ, mở QR hoặc tải PDF. Credentials tạo mã vé. Khi nguồn dữ liệu gián đoạn, yêu cầu còn ở PENDING để thử lại. |
| Soát vé | AdmissionService kiểm tra phân công với Organization. Quét QR và xác nhận thủ công cùng ghi vào `admissions`. Bảng `admission_requests` lưu kết quả theo nhân viên và khóa yêu cầu. |
| Hủy sự kiện | EventGates khóa hàng tương ứng trong `event_gates`. Vé đã dùng giữ lịch sử, vé chưa dùng chuyển VOIDED. TicketFacts ghi bản tin vào outbox trong cùng giao dịch. |

*Bảng 2.7 Ticket Admission Service*

Khi hai nhân viên cùng quét một vé, người bấm nút trước có thể gửi yêu cầu đến máy chủ sau. Giả sử giao dịch của máy A khóa được dòng `event_gates` trước. Nếu vé hợp lệ, Admission đổi trạng thái từ ISSUED sang CHECKED_IN và ghi lượt vào. Sau khi giao dịch này hoàn tất, yêu cầu của máy B nhận kết quả ALREADY_USED (Hình 3.18).

Nếu máy A mất mạng ngay sau khi máy chủ ghi thành công, nhân viên có thể gửi lại đúng yêu cầu với khóa cũ. Admission kiểm tra quyền rồi trả kết quả đã lưu. Giao diện hiển thị giờ vào lần đầu để nhân viên đối chiếu trước khi cho khách qua.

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

*Bảng 2.8 Finance Service*

Một đơn đã chốt phí 5% vẫn chịu phí 5% dù quản trị viên đổi biểu phí cho đơn mới. Nếu Commerce hỏi lại với cùng mã đơn và cùng nội dung, CommissionService trả báo phí đã lưu. Nếu các dòng vé thay đổi mà mã đơn vẫn giữ nguyên, Finance trả IDEMPOTENCY_CONFLICT.

#### Discovery Service

| Nhu cầu truy vấn | Dữ liệu và cách cập nhật |
| --- | --- |
| Tìm sự kiện | ProjectionService nhận bản tin công bố và thay đổi sự kiện từ Commerce. `public_events` phục vụ `/discover/events`. Bảng `projection_versions` giữ phiên bản mới nhất kể cả khi bản sao đã bị xóa. |
| Danh sách tham dự | AttendeeProjection nhận bản tin phát vé, vào cửa và vô hiệu vé từ Admission. Mỗi dòng trong `event_attendees` ứng với một mã vé. Commerce truy vấn danh sách qua API nội bộ. |
| Báo cáo | ReportingProjection nhận đơn và sự kiện từ Commerce, dữ liệu thu và hoàn từ Payment, kết quả đối soát từ Finance. ReportCalculator tổng hợp số liệu. ReportService kiểm tra quyền và tạo bản chụp để xem, phân trang và xuất CSV. |
| Cập nhật muộn | Inbox lọc mã bản tin lặp. Dữ liệu đã lưu chỉ thay đổi khi phiên bản thực thể tăng. ReportingBackfill quét lại từng trang của Commerce để bù sự kiện và đơn CONFIRMED cho báo cáo. |

*Bảng 2.9 Discovery Service*

Danh sách tìm kiếm chỉ hiện sự kiện PUBLISHED chưa bắt đầu. Nếu nhà tổ chức hủy một sự kiện đã công bố, khách giữ đường dẫn cũ vẫn xem được chi tiết và thấy các hạng vé ngừng bán. Khi khách đặt vé, Commerce kiểm tra lại số lượng dưới khóa.

Chẳng hạn, Discovery nhận bản tin vé đã dùng ở phiên bản 2 trước khi nhận bản tin phát vé ở phiên bản 1. Bản tin phiên bản 2 chứa đủ dữ liệu để tạo dòng người tham dự. Bản tin đến sau có phiên bản thấp hơn nên trạng thái vẫn là CHECKED_IN.

Việc đồng bộ bù từ Commerce chỉ phục vụ mô hình báo cáo. Nếu danh sách khách đến dự thiếu một lượt quét, cần đối chiếu mã vé ở Admission với bản tin soát vé và phiên bản tương ứng tại Discovery.

#### Tính tỷ lệ bán và đối chiếu doanh thu

Một hội trường có 100 chỗ nhưng nhà tổ chức chỉ mở bán 80 vé. Nếu đã bán 40 vé thì tỷ lệ bán bằng 40/80 = 50%. Khi sự kiện bị hủy, số vé còn có thể bán về 0. Hạn mức 80 vé và doanh số đã ghi nhận vẫn dùng để đối chiếu.

![Hình 2.8 Dữ liệu nguồn và bản chụp báo cáo](technical-system-assets/reporting-flow.png)

Giả sử một đơn được xác nhận vào tối thứ Sáu và khách được hoàn tiền sáng thứ Bảy. Doanh số của thứ Sáu vẫn ghi nhận đơn đó. Dòng tiền của thứ Bảy ghi khoản hoàn. Khi đối chiếu, nhà tổ chức cần xem cả ngày xác nhận đơn và ngày thực sự thu hoặc hoàn tiền.

#### Notification Service

| Loại công việc | Cách Notification xử lý |
| --- | --- |
| Xác nhận đơn | MailWorker gửi thư xác nhận đơn. Thư xác minh tài khoản do Identity phụ trách. |
| Phát vé và báo hủy | TicketMailWorker nhận công việc từ Kafka và lấy liên hệ tại Identity. Trước khi gửi thư báo vé, tác vụ kiểm tra lại hiệu lực tại Admission. |
| Nhắc lịch và vận hành | OperationsPoller đọc API nội bộ theo chu kỳ. OperationsMailWorker xử lý thông báo cho từng người nhận. |
| Lưu tiến độ | Lược đồ `notification` lưu inbox và các bảng gửi thư. Khóa theo đơn và loại thư hoặc theo công việc và người nhận giúp nhận ra yêu cầu đã có. |
| Lỗi SMTP | Tác vụ gửi lại các thư còn chờ. Nếu SMTP đã nhận thư trước khi tiến trình kịp lưu thời điểm gửi, người nhận có thể nhận thư lặp. |

*Bảng 2.10 Notification Service*

Giả sử sự kiện bị hủy khi máy chủ thư đang gặp sự cố. Trong hàng đợi có cả thư báo có vé lẫn thư báo hủy. Sau khi kết nối lại, TicketMailWorker bỏ qua thư báo vé đã mất hiệu lực, ghi `skipped_at` và dùng tên sự kiện trong đơn để gửi thư hủy.

#### Thời điểm gửi thư nhắc

Khi chuẩn bị danh sách nhắc lịch, Notification đọc số giờ nhắc trước từ Admin Operations rồi hỏi Commerce sự kiện nào sắp diễn ra. Một khách mua nhiều vé cho cùng sự kiện vẫn chỉ cần một thư nhắc. Vì vậy, khóa lưu công việc gồm mã sự kiện và mã người nhận.

Giữa lúc lập danh sách và lúc gửi, người mua có thể đã dùng hết vé. Tác vụ gửi hỏi lại điều kiện nhận thư. Nếu không lấy được trạng thái hiện hành, tác vụ giữ công việc để thử lại.

#### Admin Operations Service

| Nghiệp vụ | Cách Admin Operations xử lý |
| --- | --- |
| Cấu hình | SettingsService cho phép sửa `supportEmail` và đặt `reminderLeadHours` bằng số giờ nguyên từ 1 đến 168. Thời gian giữ vé 10 phút và giờ mở cổng trước sự kiện hai giờ là chính sách cố định. |
| Cập nhật | Quản trị viên gửi phiên bản qua `If-Match` kèm lý do. Dịch vụ khóa bản ghi `settings`, kiểm tra phiên bản, lưu giá trị mới và ghi SETTING_CHANGED trong cùng giao dịch. |
| Nhật ký | AuditSynchronizer đọc REST từ Identity, Organization, Commerce, Payment, Finance và Discovery. AuditStore che dữ liệu nhạy cảm và lưu theo cặp `(source, id)` trong `audit_records`. |
| Đồng bộ | Mỗi nguồn có một con trỏ ở `source_cursors`. Việc lưu một trang và cập nhật con trỏ diễn ra cùng giao dịch. Nếu nguồn lỗi, tác vụ ghi nhận lỗi và giữ vị trí đọc. |
| Giao diện | Admin dùng `/admin/settings` và `/admin/audit-logs`. Notification đọc giờ nhắc qua `/internal/operations/settings`. |

*Bảng 2.11 Admin Operations Service*

Hai quản trị viên cùng mở cấu hình nhắc lịch ở mức 24 giờ. Người thứ nhất lưu 48 giờ. Nếu người thứ hai gửi 72 giờ với phiên bản cũ, dịch vụ trả HTTP 409 (STALE_VERSION). Người này cần tải lại để thấy giá trị 48 giờ và quyết định có sửa tiếp hay không.

#### Khi cần tìm lại một lần xuất báo cáo

Nhật ký sửa cấu hình có ngay khi giao dịch lưu thành công. Nhật ký xuất báo cáo lại do Discovery cung cấp. Theo cấu hình mặc định, sau khi đọc xong một lượt các nguồn, Admin Operations chờ năm giây rồi đọc tiếp. Thời gian chờ thực tế còn phụ thuộc vào số trang và tốc độ phản hồi của từng nguồn.

Mỗi trang của nguồn báo cáo chứa tối đa 100 bản ghi, sắp xếp theo UUID. Một giao dịch vừa hoàn tất có thể mang mã nhỏ hơn vị trí đã đọc. Khi hết trang, tác vụ trở về đầu danh sách để tìm các bản ghi đến muộn. Khóa `(source, id)` giúp bỏ qua những dòng đã lưu. Cách đọc này đơn giản nhưng tốn thêm thời gian khi lịch sử dài.

#### Hợp đồng liên dịch vụ và xử lý lỗi

| Bên gọi | Bên nhận | Nội dung | Khi gián đoạn |
| --- | --- | --- | --- |
| Các dịch vụ | Identity | Trạng thái tài khoản và phiên. | Từ chối yêu cầu cần xác minh. |
| Commerce, Admission, Finance | Organization | Quyền thành viên, phân công, đích nhận. | Chờ xác minh quyền hoặc tài khoản nhận. |
| Discovery | Organization | Quyền FINANCE để đọc báo cáo tổ chức. | Trả 503 khi chưa xác minh được quyền. |
| Commerce | Finance | Báo phí cho đơn. | Hoàn tác tạo đơn. Giữ báo phí đã ghi ở Finance. |
| Payment | Commerce | Đơn và mã lần thử thanh toán. | Gửi lại cùng khóa yêu cầu. |
| Admission | Commerce | Đơn xác nhận và sự kiện. | Giữ yêu cầu phát vé ở PENDING để thử lại. |
| Commerce | Admission | Đóng cổng khi hủy. | Giữ cancellation_pending và thử lại. |
| Finance | Payment | Sổ tiền và xác nhận chi. | Gửi lại cùng mã băm. |
| Payment | Organization | Phiên bản đích nhận. | Gửi lại cùng mã băm. |
| Admin Operations | Sáu nguồn ở Bảng 2.11 | Nhật ký từng trang qua REST. | Lưu lỗi, giữ con trỏ và tiếp tục với nguồn khác. |

*Bảng 2.12 Hợp đồng liên dịch vụ và xử lý lỗi*

Một lời gọi REST chậm trong giao dịch có thể kéo dài thời gian giữ khóa. Với thông báo qua Kafka, dịch vụ ghi bản tin cần gửi vào outbox cùng lúc với thay đổi nghiệp vụ. Bên nhận tra inbox để nhận ra bản tin đã xử lý. Mục 4.4 phân tích trường hợp ứng dụng dừng giữa hai bước này.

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

*Bảng 2.13 Phân vùng sở hữu dữ liệu*

#### Quy ước và lựa chọn mô hình

Nhóm dùng UUID làm mã định danh, `timestamptz` để lưu thời gian và `bigint` để lưu số tiền theo đồng. Phí theo tỷ lệ tính bằng điểm cơ bản, chẳng hạn 500 bps tương ứng 5%. Các bảng dùng khóa chính, khóa ngoại và ràng buộc kiểm tra. Cột JSONB lưu bản tin, chứng từ và bản chụp.

Đơn lưu giá, tên vé, điều khoản và phí tại thời điểm tạo. Ràng buộc CHECK dùng `IS TRUE` để từ chối bản chụp phí thiếu dữ liệu. Trigger bảo vệ bản chụp đã lưu khỏi thay đổi.

#### Mô hình sự kiện và đơn hàng

![Hình 2.9 Quan hệ dữ liệu của Event Commerce](technical-system-assets/commerce-erd.png)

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

*Bảng 2.14 Mô hình sự kiện và đơn hàng*

Trong ERD, đường liền thể hiện khóa ngoại, đường đứt thể hiện tham chiếu logic. Ứng dụng dùng chung UUID cho `orders.id` và `inventory_allocations.id`. Ứng dụng cũng duy trì liên kết từ `order_items.ticket_type_id` đến hạng vé.

#### Mô hình thanh toán và vé

Payment lưu riêng lần thử, biên nhận và giao dịch. Bộ ba nhà cung cấp, đơn vị nhận tiền và mã tham chiếu xác định một giao dịch duy nhất. Khoản thu chưa ánh xạ đến đơn vẫn được lưu để đối chiếu.

![Hình 2.10 Quan hệ giữa khoản thu, vé và đối soát](technical-system-assets/transaction-erd.png)

Mỗi giao dịch có tối đa một hồ sơ ngoại lệ. Mã tham chiếu bằng chứng hoàn tiền phải duy nhất. Tổng tiền hoàn tối đa bằng khoản thu. Phí cổng cần bằng chứng đối chiếu.

Hai vé trên cùng một dòng đơn có số thứ tự (`ordinal`) lần lượt là 1 và 2. Ràng buộc duy nhất trên bộ `order_id`, `item_id`, `ordinal` ngăn tạo thừa vé khi xử lý lại. Admission dùng giá trị băm để tra cứu và bản mã để khôi phục QR. Khóa ngoại và ràng buộc duy nhất trên `admissions.ticket_id` giới hạn mỗi vé ở một lượt vào cửa.

#### Liên kết tài khoản, tổ chức và đối soát

Quan hệ thành viên dùng khóa ghép gồm mã tổ chức và mã người dùng. Bản phân công nhân viên tham chiếu khóa này. Chỉ mục duy nhất có điều kiện giới hạn mỗi tổ chức ở một đích nhận tiền ACTIVE. Phiên bản tăng khi đổi đích nhận.

Finance giới hạn một đợt đối soát cho mỗi sự kiện và một dòng đối soát cho mỗi đơn. Mã tham chiếu chi trả phải duy nhất. Payment và Organization lưu bằng chứng của mình trong bảng `payout_authorizations` tại từng dịch vụ.

#### Bất biến và kiểm soát đồng thời

Với mỗi hạng vé, gọi Q là hạn mức, R là số đang giữ và S là số đã bán. Số còn lại A = Q − R − S. Ràng buộc CHECK bảo vệ từng hạng. Commerce kiểm tra tổng hạn mức so với sức chứa khi đã khóa sự kiện.

![Hình 2.11 Tồn kho khi giữ, xác nhận và trả vé](technical-system-assets/inventory-example.png)

Commerce khóa sự kiện trước khi khóa đơn. Admission khóa cổng theo sự kiện khi phát vé, soát vé hoặc hủy. Khóa theo nhân viên và mã yêu cầu giúp tìm lại đúng quyết định khi điện thoại mất phản hồi.

#### Chỉ mục và thay đổi lược đồ

| Chỉ mục đang có | Mục đích của truy vấn được hỗ trợ |
| --- | --- |
| order_customer và order_event | Lịch sử đơn theo chủ sở hữu hoặc sự kiện, sắp theo created_at và id. |
| order_expiry | Tìm đơn PENDING_PAYMENT đến hạn mà không quét toàn bộ lịch sử. |
| event_outbox_pending và outbox_pending | Worker lấy thông điệp chưa phát, theo thời điểm sẵn sàng. |
| ticket_owner_page và ticket_event | Danh sách vé của khách và thống kê theo sự kiện. |
| admission_event_page | Lịch sử vào cửa theo thời điểm và mã admission. |
| public_upcoming và public_popular | Danh sách khám phá theo thời gian hoặc số vé đã bán. |
| report_scope và audit_time | Lọc dữ liệu theo tổ chức và tra nhật ký theo thời gian. |

*Bảng 2.15 Chỉ mục và thay đổi lược đồ*

Các tệp Flyway được đánh phiên bản riêng cho từng dịch vụ. Migration V6 của Payment bổ sung trạng thái EXPIRED cho lần thử. Migration V4 của Notification thêm thời điểm bỏ qua thư đã mất hiệu lực.

### 2.5. Hợp đồng REST

Các đường dẫn dùng tiền tố `/api/v1`. Khi sửa sự kiện, xử lý đối soát hoặc thay đổi cấu hình, bên gọi gửi phiên bản hiện tại qua `If-Match`. Hợp đồng OpenAPI trong thư mục `backend/openapi` mô tả tham số, kết quả và mã lỗi của từng thao tác.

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

*Bảng 2.16 API cho sự kiện, đặt vé và thanh toán*

#### Vé, vào cửa, đối soát và quản trị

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
| Báo cáo tổ chức | GET `/organizations/{org}/reports/summary` |
| Doanh thu từng đơn | GET `/organizations/{org}/reports/sales` |
| Xuất tệp doanh thu | GET `/organizations/{org}/reports/sales.csv` |
| Báo cáo toàn hệ thống | GET `/admin/reports/summary`, GET `/admin/reports/sales`, GET `/admin/reports/sales.csv` |
| Cấu hình vận hành | GET `/admin/settings`, PATCH `/admin/settings/{key}` |
| Tra cứu nhật ký | GET `/admin/audit-logs`, GET `/admin/audit-logs/{source}/{id}` |

*Bảng 2.17 API cho vé, đối soát, báo cáo và quản trị*

#### Ví dụ yêu cầu giữ vé

Máy khách lấy `selectionVersion` từ báo giá rồi gửi `Idempotency-Key` gồm 8–128 chữ Latin, chữ số, dấu gạch ngang hoặc gạch dưới. Máy chủ đọc giá hiện hành và tính tổng tiền cho hai vé trong yêu cầu sau.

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

Nếu máy khách mất phản hồi, lần gửi lại dùng cùng khóa và cùng nội dung. Lỗi `IDEMPOTENCY_CONFLICT` yêu cầu khách kiểm tra đơn cũ. Khi nhận `PRICE_CHANGED`, khách phải xem giá mới và xác nhận lại lựa chọn.

#### Từ báo cáo doanh thu đến nhật ký xuất tệp

Nhà tổ chức chọn một sự kiện, khoảng thời gian và múi giờ. Khi nhận yêu cầu `GET /organizations/{org}/reports/summary`, Discovery kiểm tra quyền FINANCE với Organization. Kết quả có `snapshotId`, thời điểm tạo bản chụp và các chỉ số đã tính.

Giao diện gửi lại bộ lọc và `snapshotId` khi đọc từng trang hoặc xuất CSV. Discovery xác minh lại quyền. Nếu người xem đã mất quyền, dịch vụ trả HTTP 403. Nếu bản chụp thuộc người khác, tổ chức khác hoặc bộ lọc khác, dịch vụ trả HTTP 404.

Mỗi lần xuất tạo một bản ghi `report_exports`. Khi Admin Operations đồng bộ nhật ký, quản trị viên có thể dùng giá trị `snapshot_id` trong tệp để lọc trường mã tài nguyên của hành động REPORT_EXPORTED. Hai lần tải cùng một báo cáo có chung mã tài nguyên nhưng có hai mã hành động riêng.

### 2.6. Hợp đồng sự kiện Kafka

Một bản tin JSON có `eventId`, `eventType`, `eventVersion`, `occurredAt`, `producer`, `aggregateType`, `aggregateId`, `correlationId`, `causationId` và `payload`. Bên nhận dùng `eventId` ở phần bao để nhận biết bản tin trùng. Trong bản tin vé, `payload.eventId` chỉ sự kiện bán vé. `eventVersion` mô tả hợp đồng, còn `payload.version` cho biết phiên bản của dữ liệu vé.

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

*Bảng 2.18 Chủ đề Kafka về sự kiện và đơn hàng*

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

*Bảng 2.19 Chủ đề Kafka về thanh toán, vé và đối soát*

## Chương 3. Thiết kế hệ thống bằng UML

### 3.1. Biểu đồ ca sử dụng

Khách có thể tìm sự kiện trước khi đăng nhập. Khi đặt vé, hệ thống cần biết chủ đơn. Quyền của nhà tổ chức và nhân viên còn phụ thuộc vào từng sự kiện và tổ chức mà họ tham gia.

![Hình 3.1 Ca sử dụng chính theo tác nhân](technical-system-assets/platform-use-cases.png)

Người mua chọn hạng vé, số lượng và chấp nhận điều khoản. Nếu giá thay đổi, khách phải xác nhận lại. Khi giữ vé thành công, khách nhận mã đơn và hạn giữ. Đơn có trạng thái PENDING_PAYMENT. Với đơn miễn phí, khách chọn xác nhận. Với đơn trả phí, Commerce chỉ xác nhận khi đối chiếu được khoản thu hợp lệ.

### 3.2. Mô hình lớp nghiệp vụ và lớp xử lý đơn

Ở mức nghiệp vụ, một người dùng có thể mua vé và tham gia nhiều tổ chức. Mỗi sự kiện thuộc một tổ chức. Sự kiện ở trạng thái nháp có thể chưa có hạng vé.

![Hình 3.2 Người dùng, tổ chức, sự kiện và dòng đơn](technical-system-assets/uml-order-domain.png)

Mỗi đơn có ít nhất một dòng, mỗi dòng ứng với một hạng vé của cùng sự kiện. Ở mục 5.5, hai vé Workshop cùng hạng tạo một dòng đơn với `quantity` bằng 2, `unitPrice` bằng 100.000 VND và thành tiền 200.000 VND.

#### Từ thanh toán đến đối soát

Người mua xác nhận trực tiếp đơn miễn phí. Một đơn trả phí có thể có nhiều lần thử thanh toán nếu lần trước thất bại và đơn còn hạn.

![Hình 3.3 Lần thử thanh toán, vé, lượt vào cửa và đợt đối soát](technical-system-assets/uml-ticket-domain.png)

Khi khách đặt hai vé cùng hạng cho một hội thảo, Admission cấp vé số 1 và số 2 trên cùng dòng đơn. Quan hệ giữa Ticket và Admission có bội số 1 với 0..1. Sau khi soát vé thứ nhất, nhân viên vẫn có thể tiếp nhận khách dùng vé thứ hai. Một lượt quét mới của vé thứ nhất sẽ bị từ chối.

Mỗi đợt đối soát gồm một hoặc nhiều đơn đã xác nhận của cùng sự kiện. Mỗi đơn thuộc tối đa một đợt. Nếu chỉ có đơn trên và phí cổng bằng 0, sau khi trừ 5% phí nền tảng (10.000 VND), nhà tổ chức nhận 190.000 VND.

#### Các lớp phối hợp xử lý đơn

Hình 3.2 và Hình 3.3 gắn hành vi với đối tượng ở mức nghiệp vụ. Trong mã Java, các lớp dịch vụ thực hiện những hành vi này. Các bản ghi EventView, TicketView, Item và Attempt lần lượt biểu diễn sự kiện, hạng vé, dòng đơn và lần thử thanh toán.

OrderController, OrderExpiry và OrderPaymentListener gọi OrderService từ ba điểm vào tương ứng với HTTP, bộ lập lịch và Kafka. Trong biểu đồ lớp, dấu cộng chỉ thành viên công khai và dấu trừ chỉ thành viên riêng.

![Hình 3.4 Các lớp phối hợp xử lý đơn trong Event Commerce](technical-system-assets/order-classes.png)

OrderService quyết định khi nào được thay đổi đơn. OrderRepository khóa sự kiện trước khi khóa đơn. InventoryService điều chỉnh số lượng theo từng hạng. OrderFacts ghi lịch sử và thông điệp cùng giao dịch với thay đổi trạng thái.

### 3.3. Biểu đồ hoạt động

Quản trị viên duyệt sự kiện, nhà tổ chức quyết định lúc công bố. Khi sự kiện kết thúc, Finance xét đơn đã xác nhận và các khoản tiền liên quan. Khách vắng mặt vẫn có thể có đơn đủ điều kiện đối soát.

![Hình 3.5 Hoạt động từ tổ chức sự kiện đến đối soát](technical-system-assets/business-journey.png)

### 3.4. Biểu đồ trạng thái

#### Vòng đời sự kiện

Nhà tổ chức khởi tạo bản nháp và gửi duyệt. Sau khi được duyệt, nhà tổ chức chủ động công bố sự kiện. Việc chuyển sang đang diễn ra và kết thúc phụ thuộc vào lịch sự kiện.

![Hình 3.6 Trạng thái sự kiện và điều kiện hủy](technical-system-assets/event-lifecycle.png)

Cờ `cancellation_pending` chặn bán mới và dừng cập nhật vòng đời trong khi Commerce chờ Admission đóng cổng. Sau khi hoàn tất, Commerce ghi trạng thái CANCELLED và xóa cờ.

#### Vòng đời đơn và phân bổ tồn kho

Một lần thanh toán có thể kết thúc ở FAILED khi đơn vẫn còn hạn. Lúc đó đơn giữ trạng thái PENDING_PAYMENT và phần vé đang giữ vẫn ở ACTIVE.

![Hình 3.7 Trạng thái đơn và phân bổ tồn kho](technical-system-assets/order-lifecycle.png)

Với đơn có cả vé miễn phí và vé trả phí, hệ thống chờ thanh toán đủ phần phải trả rồi mới phát toàn bộ vé.

#### Vòng đời phát hành và sử dụng vé

Đơn tại Commerce đã CONFIRMED có thể còn chờ phát vé. Khi tạo đủ vé, Admission chuyển yêu cầu phát hành từ PENDING sang READY. Mỗi vé mới có trạng thái ISSUED và một mã riêng.

![Hình 3.8 Trạng thái yêu cầu phát hành và từng vé](technical-system-assets/ticket-lifecycle.png)

### 3.5. Biểu đồ tuần tự đăng nhập và công bố sự kiện

Nét liền chỉ lời gọi, nét đứt chỉ phản hồi. Mũi tên đầu hở qua Kafka chỉ bản tin bất đồng bộ. Các khung `alt`, `opt` và `par` lần lượt chỉ nhánh lựa chọn, bước có điều kiện và các luồng song song.

#### Đăng nhập và kiểm tra quyền

Identity kiểm tra mật khẩu, lưu phiên làm mới và trả access token cùng cookie. Dịch vụ nhận yêu cầu kiểm tra chữ ký JWT và hỏi Identity về trạng thái tài khoản, phiên hiện hành.

![Hình 3.9 Đăng nhập và truy cập tài nguyên được bảo vệ](technical-system-assets/auth-sequence.png)

#### Duyệt và công bố sự kiện

Yêu cầu gửi duyệt phải có lịch, địa điểm, sức chứa, điều khoản và hạng vé hợp lệ. Quản trị viên gửi `If-Match` khi duyệt hoặc từ chối. Khi từ chối, quản trị viên phải nêu lý do.

![Hình 3.10 Duyệt, công bố và cập nhật danh sách sự kiện](technical-system-assets/publish-sequence.png)

Commerce ghi trạng thái, phiên bản, lịch sử và outbox. Sau khi công bố, Discovery nhận thông điệp qua Kafka và cập nhật dữ liệu công khai nếu phiên bản mới hơn. Bản được duyệt nhưng chưa công bố vẫn nằm ngoài kết quả tìm kiếm.

### 3.6. Biểu đồ tuần tự đặt vé và thanh toán

#### Giữ vé và tạo đơn

Commerce bắt đầu giao dịch `reserve` trước khi xác minh khách và khóa yêu cầu. Dịch vụ gộp số lượng theo hạng để so sánh với lần gửi trước. Chỉ yêu cầu mới đi tiếp đến bước khóa sự kiện.

![Hình 3.11 Giữ vé và tạo đơn với báo phí từ Finance](technical-system-assets/reservation-sequence.png)

Finance ghi báo phí trong giao dịch riêng. Commerce lưu bản chụp phí vào `orders.commission_snapshot` cùng đơn và tồn kho. Khi tạo đơn thất bại, Commerce hoàn tác cả số lượng đã giữ. Gửi lại cùng khóa và nội dung của một đơn đã tạo sẽ trả về đơn đó với hạn ban đầu.

#### Khởi tạo và chọn phương thức thanh toán

Payment đọc đơn và đề nghị Commerce cấp mã lần thử (claim). Sau khi tạo phiên thanh toán mô phỏng, API trả đối tượng `Attempt`. Giao diện dùng mã lần thử để lấy `CheckoutSession` trước khi khách chọn QR hoặc thẻ.

![Hình 3.12 Tạo lần thử, đọc phiên và chọn phương thức](technical-system-assets/payment-sequence.png)

Hạn giữ là `capturedAt` cộng 600 giây. Khi đơn đủ điều kiện, hạn thanh toán là thời điểm sớm hơn giữa hạn giữ và giờ bắt đầu sự kiện. Payment kiểm tra lại `activeAttemptId` và thời gian còn lại trước khi chọn phương thức. Hạn của QR hoặc thẻ còn phụ thuộc cấu hình và bị giới hạn bởi hạn thanh toán.

#### Xác minh biên nhận

Trong môi trường mô phỏng, worker hoặc tác vụ truy vấn gọi `MockProvider.deliver`. Phương thức này gọi trực tiếp `ReceiptService.receive`. Đường webhook cũng dùng phương thức tiếp nhận đó.

![Hình 3.13 Xác minh biên nhận và đối chiếu giao dịch](technical-system-assets/receipt-sequence.png)

Payment xác minh HMAC trên nội dung gốc, nhà cung cấp, đơn vị nhận tiền và độ lệch thời gian giao tối đa 300 giây. Mã `deliveryId` nhận diện lần giao. Bộ ba nhà cung cấp, đơn vị nhận và mã tham chiếu giúp phát hiện cùng khoản thu xuất hiện trong nhiều lần giao.

#### Áp dụng khoản thu vào đơn

Commerce khóa sự kiện rồi khóa đơn. Nếu mã bản tin đã có trong inbox, giao dịch kết thúc và bộ nhận gửi ACK. Nếu bản tin mới chứa mã lần thử không khớp đơn, Commerce hoàn tác cả thao tác ghi inbox. Bộ nhận chưa gửi ACK cho lần xử lý lỗi này.

![Hình 3.14 Áp dụng bằng chứng thanh toán thành công](technical-system-assets/confirmation-sequence.png)

Với bản tin hợp lệ, Commerce kiểm tra hạn và tra `paymentId` trước khi áp dụng khoản thu. Lần đầu xử lý một khoản SUCCESS, dịch vụ ghi `event.order.payment-result.v1`. Riêng nhánh APPLIED ghi thêm `event.order.confirmed.v1` để phát vé. Sau commit, tác vụ phát bản tin và việc gửi ACK diễn ra độc lập.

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

*Bảng 3.1 Kết quả thanh toán và tác động đến đơn*

Nếu lịch trả kết quả rơi vào hoặc sau hạn thanh toán QR hay thẻ, Payment mô phỏng kết quả FAILED. Với phiên chưa dùng, `MockProvider.query` có thể gọi `closeUnused` khi hết hạn giữ, trước cả tin từ Commerce. Để ghi EXPIRED, phiên phải còn chờ, chưa có phương thức, kịch bản, lịch trả kết quả, dấu vết thu tiền, biên nhận hay giao dịch.

#### Trả vé sau khi hết hạn giữ

Mỗi lượt, OrderExpiry chọn tối đa 100 đơn đến hạn hoặc thuộc sự kiện đã hủy. Mặc định, tác vụ chờ ba giây sau mỗi lượt. Commerce cũng kiểm tra hạn khi khách mở chi tiết đơn và khi xử lý kết quả thanh toán.

![Hình 3.15 Trả tồn kho và kiểm tra phiên thanh toán chưa dùng](technical-system-assets/release-sequence.png)

Ở Hình 2.11, giữ hai vé làm số vé khả dụng giảm từ 60 xuống 58. Khi hết hạn, `InventoryService.close` khóa phân bổ ACTIVE, giảm `reserved` đi hai, giữ nguyên `sold` và ghi EXPIRED. Số vé khả dụng trở lại 60.

Vé được trả khi giao dịch ở bước 07 hoàn tất. Ở bước 14, Commerce đóng claim còn chờ và chỉ sửa `payment_status` nếu đúng lần thử hiện tại đang PENDING. Khi khách hủy hợp lệ, đơn chuyển sang CANCELLED và phân bổ sang RELEASED.

### 3.7. Biểu đồ tuần tự phát hành, soát vé và hủy sự kiện

#### Phát hành từng vé

Admission lưu mã bản tin và yêu cầu phát hành trong cùng giao dịch rồi mới gửi ACK cho Kafka. Tác vụ nền phát vé trong giao dịch khác. Nếu Identity tạm mất kết nối, đơn đã xác nhận vẫn còn yêu cầu để xử lý lại.

![Hình 3.16 Tiếp nhận đơn và phát hành vé theo từng dòng](technical-system-assets/issuance-sequence.png)

Khi nhóm giả lập lỗi tra cứu thông tin liên hệ, API báo ISSUING. Yêu cầu vẫn ở trạng thái PENDING và đơn chưa có vé. Lần thử lại thành công, Admission tạo đủ hai vé, ghi outbox cho từng vé rồi chuyển yêu cầu sang READY.

#### Thông báo cho người mua

Notification lưu công việc gửi thư trước khi xác nhận bản tin. Với thư báo vé, TicketMailWorker hỏi lại Admission vì sự kiện có thể đã bị hủy trong lúc thư còn chờ. Điều kiện gửi gồm yêu cầu phát hành READY, cổng OPEN, sự kiện chưa kết thúc và còn ít nhất một vé ISSUED.

![Hình 3.17 Kiểm tra hiệu lực trước khi gửi thư báo vé](technical-system-assets/notification-sequence.png)

Nếu đủ điều kiện, khách nhận liên kết tới đơn hàng. Khi SMTP xác nhận gửi thành công, tác vụ ghi `delivered_at`. Nếu vé đã mất hiệu lực, tác vụ chỉ ghi `skipped_at`. Với thư hủy, dịch vụ dùng tên sự kiện đã lưu, tra lại tên theo đơn nếu dữ liệu cũ thiếu tên. Lỗi SMTP khiến công việc tiếp tục chờ để thử lại.

#### Soát vé tại cổng

Quét QR và xác nhận thủ công cùng gọi `consume`. Trong giao dịch này, Admission xác minh tài khoản tại Identity và hỏi Organization về quyền soát vé. Organization đối chiếu sự kiện tại Commerce. Sau đó Admission mới tra kết quả theo cặp nhân viên và khóa yêu cầu.

![Hình 3.18 Soát vé, gửi lại yêu cầu và từ chối vé đã dùng](technical-system-assets/admission-sequence.png)

Nếu nhân viên còn quyền và gửi lại đúng yêu cầu với khóa cũ, Admission trả quyết định đã lưu kèm `replayed=true`, kể cả khi lần đầu bị từ chối. Nếu giữ khóa nhưng đổi sự kiện, cách quét hoặc dữ liệu vé, dịch vụ trả HTTP 409. Với khóa mới, vé đã dùng cho kết quả ALREADY_USED khi cổng còn mở. Khi nhập mã thủ công, nhân viên phải bấm xác nhận sau khi tra cứu.

#### Hủy sự kiện khi còn đơn và vé

Khi nhận lệnh hủy, Commerce chặn bán mới, hủy các đơn PENDING_PAYMENT và trả vé đang giữ. Sau khi lưu yêu cầu hủy, Commerce đề nghị Admission đóng cổng.

![Hình 3.19 Đóng cổng và phục hồi yêu cầu hủy sự kiện](technical-system-assets/cancellation-sequence.png)

Nếu giao dịch soát vé hoàn tất trước, vé giữ trạng thái CHECKED_IN. Khi cổng đã đóng, Admission chặn lượt vào mới, vô hiệu các vé ISSUED và dừng các yêu cầu phát hành còn chờ. Commerce ghi CANCELLED cho sự kiện và đánh dấu EXCEPTION trên đơn đã xác nhận có khoản thu SUCCESS.

Nếu chưa đóng được cổng, API trả HTTP 503 (CANCELLATION_PENDING). Commerce tiếp tục chặn bán và thử lại. Sau khi nhận tin hủy, Payment mở hồ sơ rà soát khoản thu.

### 3.8. Biểu đồ tuần tự đối soát

#### Lập yêu cầu và bắt đầu xử lý

Thành viên có quyền FINANCE gửi yêu cầu sau khi sự kiện chuyển sang COMPLETED. Finance đối chiếu tổ chức, tài khoản nhận, các đơn đã xác nhận, khoản thu và ngoại lệ với Organization, Commerce và Payment.

![Hình 3.20 Lập đợt đối soát và chuyển sang xử lý](technical-system-assets/settlement-sequence.png)

Admin gọi `process` với `If-Match` và lý do. Finance kiểm tra lại số tiền, đích nhận rồi chuyển PENDING sang PROCESSING. Gọi `settle` ngay ở PENDING trả HTTP 409 với mã INVALID_SETTLEMENT_STATE.

#### Ghi bằng chứng và hoàn tất đối soát

Phí phần trăm được làm tròn HALF_UP trên từng vé, tối đa bằng giá vé. Hai vé giá 100.000 VND với mức phí 5% tạo doanh số 200.000 VND. Nếu phí cổng đã đối chiếu bằng 0 và không có khoản hoàn, số tiền chi trả là 200.000 − 10.000 = 190.000 VND.

![Hình 3.21 Ghi bằng chứng, xác minh và chốt đối soát](technical-system-assets/settlement-completion-sequence.png)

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

*Bảng 3.2 Phục hồi và kiểm soát chi trả*

Khi khách được hoàn đủ khoản thu đã áp dụng cho đơn, hệ thống đảo toàn bộ phí tương ứng. Hoàn tiền thu dư hoặc thu muộn giữ nguyên phí của giao dịch bán vé hợp lệ. Nếu thiếu bản chụp phí hoặc chứng từ phí cổng, người xử lý phải bổ sung trước khi chi trả.

## Chương 4. Áp dụng mẫu thiết kế

Ở cấp lớp, nhóm dùng ba mẫu GoF là Builder, Adapter và Chain of Responsibility. Các mục 4.3–4.5 trình bày cách tổ chức giao dịch và trao đổi bản tin.

### 4.1. Builder và Adapter khi tích hợp dịch vụ

#### Builder – mẫu khởi tạo

Trước khi tạo đơn, Commerce cần gọi Finance để lấy báo phí. Trong hàm tạo của CommissionClient, nhóm dùng `RestClient.Builder` có sẵn của Spring. Đối tượng `SimpleClientHttpRequestFactory` đặt giới hạn kết nối hai giây và đọc phản hồi ba giây. Builder nhận cấu hình này cùng địa chỉ Finance.

```java
this.client = RestClient.builder()
    .baseUrl(baseUrl)
    .requestFactory(factory)
    .build();
```

![Hình 4.1 Builder tạo HTTP client để lấy báo phí](technical-system-assets/uml-builder.png)

Hàm `build()` tạo RestClient dùng chung cho các lần báo phí. Ở Admission, SourceClient dùng cùng mẫu này và đặt thêm header nội bộ. CommissionClient vẫn phải kiểm tra phản hồi và trả HTTP 503 nếu thiếu dữ liệu báo phí.

#### Adapter – mẫu cấu trúc

Spring Security nhận danh tính người dùng qua giao diện `Converter<Jwt, AbstractAuthenticationToken>`. Trong khi đó, Identity trả về trạng thái phiên và các vai trò. Lớp CurrentAccountAuthentication của Commerce và Admission làm nhiệm vụ chuyển đổi giữa hai giao diện này.

![Hình 4.2 Adapter chuyển thông tin phiên thành danh tính xác thực](technical-system-assets/uml-adapter.png)

Giả sử quản trị viên vừa thu hồi một vai trò sau khi người dùng đã đăng nhập. Phương thức `convert` lấy `sub` và `sid` trong JWT để gọi `IdentityClient.sessionState`. Nếu tài khoản và phiên còn hiệu lực, đối tượng JwtAuthenticationToken nhận tập quyền hiện hành. Lần gọi kế tiếp vì thế phản ánh thay đổi vừa rồi.

Controller tiếp nhận cùng một kiểu danh tính do Spring Security cung cấp. Đổi lại, mỗi lần xác thực phát sinh một lời gọi Identity. Nếu tài khoản bị khóa, phiên bị thu hồi hoặc Identity chưa thể xác minh, yêu cầu xác thực thất bại.

### 4.2. Chain of Responsibility trong chuỗi bộ lọc

Hai thao tác làm mới phiên và đăng xuất đều dùng cookie. Identity đăng ký CookieOriginFilter trước UsernamePasswordAuthenticationFilter để kiểm tra nguồn gửi lệnh POST đến `/api/v1/auth/refresh` và `/api/v1/auth/logout`. Theo mẫu hành vi Chain of Responsibility, mỗi bộ lọc có thể dừng yêu cầu hoặc chuyển cho bước kế tiếp.

![Hình 4.3 Hai nhánh xử lý của CookieOriginFilter](technical-system-assets/uml-filter-chain.png)

| Đầu vào của bộ lọc | Quyết định | Tác động quan sát được |
| --- | --- | --- |
| POST làm mới phiên hoặc đăng xuất, thiếu Origin hoặc Origin ngoài danh sách | Dừng chuỗi xử lý. | HTTP 403 và mã ORIGIN_NOT_ALLOWED. |
| POST làm mới phiên hoặc đăng xuất từ Origin hợp lệ | Gọi chain.doFilter. | Các bước sau tiếp tục xác minh phiên. |
| Yêu cầu khác | Chuyển tiếp. | Áp dụng các quy tắc tương ứng của chuỗi bảo mật. |

*Bảng 4.1 Quyết định của CookieOriginFilter*

Hai thao tác dùng chung quy tắc kiểm tra nguồn. Lời gọi `chain.doFilter` chuyển quyền quyết định cho bước sau. Vì vậy cần kiểm thử cả thứ tự đăng ký bộ lọc và trường hợp nguồn hợp lệ nhưng phiên đã hết hạn.

### 4.3. Repository và lớp dịch vụ trong xử lý đơn

Repository tập trung các thao tác đọc và khóa dữ liệu. Lớp dịch vụ (Service Layer) điều phối giao dịch. Trong Hình 3.4, lệnh đặt vé từ HTTP, kết quả thanh toán từ Kafka và yêu cầu hết hạn từ bộ lập lịch đều đi qua OrderService. Cả ba luồng phải đọc đơn theo cùng một quy tắc.

| Thành phần | Trách nhiệm khi xử lý đơn |
| --- | --- |
| OrderService | Chọn nhánh nghiệp vụ, kiểm tra điều kiện và xác định ranh giới giao dịch. |
| OrderRepository | Đọc đơn và dòng đơn, khóa sự kiện rồi khóa đơn khi cần cập nhật. |
| EventRepository | Đọc sự kiện, hạng vé và thực hiện khóa trên bản ghi sự kiện. |
| InventoryService | Tăng số giữ hoặc đóng phân bổ theo trạng thái đích. |
| OrderFacts | Ghi lịch sử và thông điệp cần phát sau commit. |

*Bảng 4.2 Repository và lớp dịch vụ trong xử lý đơn*

Khi khoản thu đến đúng lúc tác vụ hết hạn chạy, cả hai luồng gọi `OrderRepository.lock`. Luồng lấy khóa sau đọc lại trạng thái đã cập nhật. Việc dùng chung thứ tự khóa giúp Commerce chỉ đóng phân bổ ACTIVE một lần. Khi thay đổi cách lưu đơn, nhóm vẫn phải sửa cả câu lệnh SQL trong OrderService.

**Điều kiện hủy đơn.** OrderRepository tính `canCancel` cho đơn PENDING_PAYMENT còn hạn thanh toán, khi sự kiện PUBLISHED và chưa chờ hủy. Trạng thái thanh toán phải là NONE, FAILED hoặc REFUNDED. Khi có lần thử PENDING, hệ thống từ chối hủy để chờ đối chiếu. Tác vụ hết hạn vẫn có thể trả vé khi đến `expiresAt`.

### 4.4. Transactional Outbox và Idempotent Consumer

Sau khi xác nhận đơn, Commerce có thể dừng trước khi gửi bản tin cho Kafka. Nếu chỉ lưu đơn, Admission sẽ thiếu thông tin để phát vé. Với Transactional Outbox, Commerce ghi cả đơn và bản tin trong cùng giao dịch. EventOutboxPublisher đọc lại bản tin đã lưu và dùng lại mã cũ khi phải gửi lần nữa.

![Hình 4.4 Outbox, inbox và hai nhánh xác nhận độc lập](technical-system-assets/outbox-sequence.png)

Mỗi lượt, tác vụ phát dùng `FOR UPDATE SKIP LOCKED` để lấy tối đa 10 dòng đến hạn. Nếu lần gửi thất bại, tác vụ hẹn lại sau 10 giây. Kafka có thể đã nhận bản tin khi tiến trình dừng trước lúc ghi `published_at`. Lúc khởi động lại, tác vụ sẽ gửi bản tin ấy thêm một lần.

Tại Discovery, Idempotent Consumer ghi inbox và cập nhật bản sao trong một giao dịch rồi mới gửi ACK. Dịch vụ bỏ qua mã bản tin đã nhận và phiên bản dữ liệu cũ. Bản tin vẫn lỗi sau các lần thử lại được chuyển sang DLT.

### 4.5. CQRS trong tìm kiếm và báo cáo

Trang tìm kiếm cần lọc hàng loạt sự kiện, còn lệnh đặt vé cần kiểm tra chính xác một số hạng vé. Nhóm áp dụng CQRS bằng cách để Commerce xử lý lệnh giữ vé và xác nhận đơn, còn Discovery duy trì các mô hình đọc riêng cho tìm kiếm và báo cáo.

![Hình 4.5 Luồng cập nhật mô hình đọc khi đơn được xác nhận](technical-system-assets/uml-report-flow.png)

Với báo cáo, OrderFacts ghi `event.order.confirmed.v1` vào outbox. EventOutboxPublisher phát tin qua Kafka. ReportingListener chuyển tin cho ReportingProjection để ghi `report_inbox` và cập nhật `report_entities` nếu phiên bản tăng. ReportService đọc các bản ghi này.

Khi tồn kho thay đổi, ProjectionListener nhận bản tin `event.event.updated.v1`. Trong lúc bản tin còn chờ, trang tìm kiếm có thể vẫn báo còn vé. Commerce kiểm tra lại số lượng khi khách đặt.

ReportService tạo bản chụp ở mức REPEATABLE_READ. Khi đọc trang sau hoặc xuất CSV, giao diện gửi lại `snapshotId` và bộ lọc cũ. Cách này giữ cho các lần đọc khớp nhau dù nguồn có thể vừa phát sinh thêm đơn.

### 4.6. Nguyên tắc SOLID, độ gắn kết và sự phụ thuộc

Nhóm xem xét SOLID qua hai thay đổi thường gặp trong dự án là thay cách xác thực và điều chỉnh quy tắc giữ vé.

| Nguyên tắc | Ví dụ và giới hạn |
| --- | --- |
| SRP – Một trách nhiệm | InventoryService giữ và trả vé, OrderRepository đọc và khóa đơn, OrderFacts ghi lịch sử cùng bản tin. OrderService còn chứa SQL nên thay đổi lược đồ có thể buộc lớp này thay đổi. |
| OCP – Mở/đóng | Identity đăng ký CookieOriginFilter qua `addFilterBefore`. Nhóm có thể kiểm tra Origin bằng bộ lọc mới mà vẫn dùng các bộ lọc sẵn có. |
| LSP – Thay thế Liskov | Nếu đổi PasswordEncoder, lớp thay thế phải nhận đúng mật khẩu hợp lệ và bác mật khẩu sai, kể cả với bản băm Argon2 cũ. Đây là tiêu chí kiểm thử khi thay thế. Nhóm chưa thử thay bộ mã hóa. |
| ISP – Phân tách giao diện | Adapter chỉ cần `sessionState` nhưng IdentityClient tại Commerce còn có `lookup` và `addRole`. Một giao diện đọc phiên riêng sẽ thu hẹp phần phụ thuộc này. |
| DIP – Đảo ngược phụ thuộc | AuthService nhận PasswordEncoder và UserRepository qua hàm tạo. SecurityConfiguration chọn lớp cụ thể Argon2PasswordEncoder. Luồng xác thực chỉ gọi các phương thức của giao diện. |

*Bảng 4.3 Vận dụng SOLID trong các lớp xử lý đơn và xác thực*

Các thao tác giữ và trả vé cùng chịu ràng buộc về hạn mức nên nhóm đặt chúng trong InventoryService. Đây là căn cứ để đánh giá độ gắn kết (cohesion) của lớp.

Về mức phụ thuộc (coupling), OrderService gọi trực tiếp JdbcTemplate và CommissionClient. Nếu tách giao diện báo phí chỉ có `quote`, nhóm có thể kiểm thử giữ vé độc lập với HTTP. Khi vận hành, luồng này vẫn phải chờ Finance phản hồi.

## Chương 5. Cài đặt, kiểm thử và demo

### 5.1. Cài đặt và khởi chạy

Nhóm chạy thử trên máy đã cài Java 21, Node.js 20, npm, Python 3, GNU Make và Docker Compose. Dự án dùng Gradle Wrapper. Sau khi khởi động Docker, mở thư mục gốc của dự án và chạy lần lượt hai lệnh sau.

```sh
make dev
make status
```

Lệnh `make dev` khởi động năm thành phần hạ tầng, cài các gói giao diện còn thiếu và xây dựng mười ứng dụng Spring Boot cùng bốn ứng dụng Angular. Lệnh `make status` cho biết tiến trình nào đã sẵn sàng nhận yêu cầu.

![Hình 5.1 Các tiến trình và hạ tầng của dev và validation](technical-system-assets/local-deployment.png)

Khách mua vé tại `http://localhost:14200/`. Nhà tổ chức, quản trị viên và nhân viên soát vé lần lượt dùng các đường dẫn `/org/`, `/admin/` và `/staff/` trên cùng máy chủ. Thông tin đăng nhập quản trị nằm trong `.runtime/dev/credentials.json`. Có thể đọc thư thử nghiệm trên MailHog ở cổng 18025.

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

*Bảng 5.1 Cổng dịch vụ và hạ tầng*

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

Với yêu cầu soát vé, dịch vụ kiểm tra JWT, tình trạng phiên và phân công của nhân viên tại sự kiện. Nếu nhân viên đã bị thu hồi quyền thì ngay cả yêu cầu gửi lại cũng bị từ chối. Các lời gọi giữa các dịch vụ đến API nội bộ phải có `X-Service-Token`.

![Hình 5.2 Các lớp bảo vệ trên đường đi của yêu cầu](technical-system-assets/security-boundaries.png)

#### Thời hạn phiên và liên kết xác minh

Trong môi trường phát triển, access token có hạn 10 phút và phiên làm mới có hạn 30 ngày. Cookie được đặt HttpOnly, SameSite=Lax và cho phép cấu hình Secure. Identity kiểm tra Origin khi làm mới phiên hoặc đăng xuất. Liên kết xác minh email có hạn 24 giờ, liên kết đặt lại mật khẩu có hạn 30 phút và thời gian chờ gửi lại là 60 giây.

#### Bảo vệ dữ liệu và tệp vé

Hệ thống kiểm tra nội dung và giá trị SHA-256 của ảnh PNG hoặc JPEG có dung lượng tối đa 5 MB. Tài khoản nhận tiền được mã hóa khi lưu và che bớt số khi hiển thị. Admission dùng giá trị băm để tìm vé và dùng bản mã để hiển thị lại cùng một QR.

Khi khách tải vé, TicketDocuments kiểm tra chủ sở hữu, tạo PDF trong bộ nhớ, lưu tệp vào MinIO và trả về đúng nội dung vừa tạo. Vé đã dùng hoặc đã bị vô hiệu chỉ còn thông tin trạng thái thay cho QR. Nếu nhận lỗi PDF_UNAVAILABLE, khách có thể tải lại tệp.

Mã QR trên vé là mã tĩnh. Nếu người mua gửi ảnh mã cho người khác, người xuất trình mã hợp lệ trước có thể vào cửa. Nhân viên cần kết nối đến máy chủ để kiểm tra trạng thái mới nhất. Máy chủ xác minh hiệu lực của vé. Danh tính người cầm mã vẫn cần được kiểm tra riêng nếu sự kiện yêu cầu.

Khóa mã hóa dữ liệu cần được giữ qua các lần khởi động để đọc bản ghi cũ. Identity tạo cặp khóa RSA trong bộ nhớ khi khởi động. Việc quản lý và luân chuyển khóa tập trung còn cần hoàn thiện trước khi đưa hệ thống vào vận hành thực tế.

#### Quan sát và phục hồi tác vụ

Khi khách báo đã trả tiền nhưng chưa có vé, nhân viên tra mã đơn tại Commerce. Nếu đơn đã xác nhận, bước tiếp theo là kiểm tra bản tin trong outbox, bản ghi tiếp nhận và yêu cầu phát hành tại Admission. Actuator cho biết dịch vụ có đang hoạt động hay không. Trạng thái từng đơn cho biết công việc dừng ở đâu.

| Tình huống | Trạng thái được giữ và hướng xử lý |
| --- | --- |
| Kafka không khả dụng | Giữ bản ghi outbox chưa gửi. Kiểm tra lỗi và số lượng tồn đọng trước khi phát lại. |
| Nội dung bản tin lỗi | Kiểm tra DLT, xác minh dữ liệu trước khi phát lại. Inbox ngăn xử lý trùng. |
| SMTP lỗi | Giữ công việc gửi thư để thử lại, bảo toàn trạng thái đơn và vé. |
| Đã gửi thư nhưng chưa ghi trạng thái | Nếu tiến trình dừng sau khi SMTP nhận thư, lần thử lại có thể gửi trùng cho người nhận. |
| Payment chưa rõ hoặc mất callback | Truy vấn lại nhà cung cấp và xác minh bằng chứng qua ReceiptService. |
| Hủy sự kiện bị gián đoạn | Giữ yêu cầu và cờ cancellation_pending. Tác vụ nền đóng cổng rồi hoàn tất hủy. |
| Phát hành hoặc tạo PDF lỗi | Xử lý lại yêu cầu phát hành còn chờ hoặc tạo lại PDF theo quyền hiện tại. Mã vé đã cấp được giữ nguyên. |
| Đối soát quá hạn chờ hoặc UNKNOWN | Giữ đợt đối soát và bằng chứng. Đọc lại hoặc gửi lại cùng quyết định để tránh chi hai lần. |
| Dữ liệu đọc cập nhật chậm | Tra bản tin, phiên bản và lỗi nguồn. Với đơn đã xác nhận và sự kiện, kiểm tra thêm tiến độ đọc bù từ Commerce. |

*Bảng 5.2 Quan sát và phục hồi tác vụ*

### 5.3. Phương pháp kiểm thử

Nhóm dùng kiểm thử đơn vị để kiểm tra từng quy tắc tính toán. Với tình huống hai người cùng quét một mã, nhóm cần hai giao dịch cùng truy cập cơ sở dữ liệu. Trên trình duyệt, nhóm kiểm tra thông báo mà nhân viên nhìn thấy và đối chiếu số lượt vào cửa với báo cáo của nhà tổ chức.

![Hình 5.3 Các mức kiểm thử và phạm vi bằng chứng](technical-system-assets/test-layers.png)

#### Kiểm thử các rủi ro nghiệp vụ

| Rủi ro | Phép thử và kết quả cần kiểm tra |
| --- | --- |
| Bán vượt hạn mức | OrderIntegrationTest cho 100 khách cùng đặt chiếc vé cuối. Chỉ một đơn giữ được vé. Kịch bản trên trình duyệt dùng hai khách gửi lệnh cùng lúc. |
| Vừa xác nhận, vừa hết hạn | OrderIntegrationTest đối chiếu số vé đang giữ, số đã bán và số còn lại sau khi cả hai giao dịch kết thúc. |
| Thu muộn hoặc lặp | PaymentIntegrationTest và OrderIntegrationTest kiểm tra khoản thu lặp, đơn hết hạn và hạn giữ ban đầu khi thử lại. |
| Mất kết nối khi phát vé | TicketIntegrationTest cho truy vấn liên hệ thất bại rồi chạy lại. Đơn nhận đúng hai vé. |
| Phát hành trùng | TicketIntegrationTest xử lý song song cùng đơn rồi kiểm tra số thứ tự và tính ổn định của QR. |
| Hai máy cùng soát vé | TicketIntegrationTest chỉ chấp nhận một lần. Khi gửi lại cùng yêu cầu, dịch vụ cho biết đây là kết quả cũ. |
| Hủy trong lúc phát hoặc soát vé | TicketIntegrationTest kiểm tra cổng đã đóng, vé chưa dùng bị vô hiệu và lịch sử vào cửa còn nguyên. |
| Lặp yêu cầu chi tiền | SettlementIntegrationTest kiểm tra tính duy nhất của yêu cầu và mã tham chiếu khi kết quả còn chưa rõ. |
| Báo cáo lệch với CSV | ReportingIntegrationTest thêm đơn mới giữa hai lần đọc. Các trang và CSV dùng cùng bản chụp phải khớp. |
| Ghi đè cấu hình | OperationsIntegrationTest gửi phiên bản cũ sau lần lưu đầu. Dịch vụ từ chối và chỉ ghi một lần thay đổi. |
| Nhật ký trùng hoặc lộ dữ liệu | OperationsIntegrationTest nhập lại cùng bản ghi có nội dung khác. Bản gốc đã che dữ liệu nhạy cảm phải được giữ lại. |
| Gửi thư thất bại | MailDeliveryIntegrationTest và NotificationIntegrationTest kiểm tra công việc còn trong hàng chờ sau lỗi gửi. |

*Bảng 5.3 Kiểm thử các rủi ro nghiệp vụ*

### 5.4. Kết quả kiểm thử

Bảng 5.4 ghi lại kết quả theo từng đợt. Nhiều ca được chạy lại sau khi sửa mã nên số ca giữa các dòng có phần trùng nhau.

| Đợt kiểm thử | Kết quả ghi nhận | Phạm vi |
| --- | --- | --- |
| 20/11/2026 | 193 ca backend, 148 ca frontend, 4 bản dựng và 733 phép kiểm tra trên trình duyệt. | Đợt tích hợp thứ sáu trên máy phát triển. |
| 21/11/2026 | Một đơn 200.000 VND, hai vé, hai lượt vào cửa, đối soát 190.000 VND. | Bốn vai trò, thanh toán và chi trả mô phỏng. |
| 21/11/2026 | 196 ca backend, 171 ca frontend, 4 bản dựng, 73 phép kiểm tra tạo sự kiện và 17 phép kiểm tra phục hồi. | Thay đổi luồng soạn sự kiện. |
| 22/12/2026 | Đạt 207/207 ca backend, 181/181 ca frontend và 4/4 bản dựng. | Gradle và Angular. |
| 22/12/2026 | Đạt 75/75 ca mới với 582 phép kiểm tra. Có 2.037 phép kiểm tra trong 14 luồng cũ. API đạt 4/4 ca. | Playwright, MailHog, camera mô phỏng và đối chiếu khoản thu. |
| 24/12/2026 | Đạt 207/207 ca backend, 186/186 ca frontend và 4/4 bản dựng. | Gradle, ChromeHeadless và bốn ứng dụng Angular. |

*Bảng 5.4 Kết quả kiểm thử theo đợt*

Ngày 24/12, bộ kiểm thử backend gồm 22 lớp. Tác vụ quét đơn hết hạn ghi hai lỗi kết nối đến cơ sở dữ liệu thử nghiệm sau khi hai nhóm kiểm thử đã kết thúc. Khi chạy riêng bốn lớp của Commerce, cả 47 ca đều đạt và hai lỗi trên không xuất hiện lại.

Trong kết quả XML ngày 22/12, Admission có 24 ca, Discovery có 14 ca và Admin Operations có 5 ca. Cả 43 ca đều đạt và đã nằm trong kết quả backend của ngày đó. Phần quét QR trên trình duyệt dùng video mô phỏng.

#### Hai tình huống phải dừng giao dịch

Ngày 22/12, ở ca TIME-QR-AT, đơn chỉ còn 6 giây sau khi làm tròn. Thời gian này đúng bằng ngưỡng tối thiểu. Giao diện khóa nút hiển thị QR thanh toán và API trả HTTP 409. Hệ thống chưa tạo giao dịch hay phát vé.

![Hình 5.4 Chặn thanh toán QR khi thời gian còn lại quá ngắn](technical-system-assets/demo/qr-time-limit.png)

Ca BATCH-UNKNOWN cùng ngày có một đơn đã thu 100.000 VND và một đơn hết hạn với giao dịch còn PENDING. Dù số tiền dự kiến chi là 95.000 VND, Finance vẫn chặn đối soát do chưa rõ kết quả giao dịch thứ hai (PAYMENT_UNKNOWN).

![Hình 5.5 Chặn đối soát khi còn khoản thanh toán chưa rõ kết quả](technical-system-assets/demo/settlement-pending.png)

#### Cùng một mã vé qua hai lần quét

Lúc 11 giờ 20 ngày 21/11/2026, nhân viên quét vé có mã bắt đầu bằng 4c1f5941. Lần đầu, màn hình báo thành công. Nhân viên chọn quét vé tiếp theo rồi đưa cùng mã vào máy. Màn hình bên phải báo vé đã dùng và hiện lại giờ vào cửa lần đầu.

![Hình 5.6 Kết quả hai lần quét cùng một vé](technical-system-assets/demo/check-in-twice.png)

Nhân viên tra cứu vé thứ hai và bấm xác nhận. Lúc này cả hai vé đã bán đều được sử dụng. Tỷ lệ tham dự là 2/2 = 100%. Tỷ lệ bán chỉ đạt 2/20 = 10% vì mẫu số là hạn mức vé mở bán.

![Hình 5.7 Số vé đã dùng trên màn hình nhân viên và báo cáo của nhà tổ chức](technical-system-assets/demo/attendance-report.png)

#### Đối chiếu cấu hình và tệp xuất với nhật ký

Trong lần thử ngày 21/11/2026, quản trị viên đổi thời gian nhắc lịch từ 24 lên 48 giờ. Ảnh bên trái cho thấy giá trị đã lưu. Ảnh bên phải ghi cả hai giá trị và lý do thay đổi.

![Hình 5.8 Cấu hình nhắc lịch và bản ghi thay đổi tương ứng](technical-system-assets/demo/settings-history.png)

Cũng trong đợt thử này, nhóm kiểm tra phí trên hai đơn riêng, mỗi đơn 100.000 VND. Đơn đầu giữ mức 5% khi đặt vé. Đơn sau áp dụng mức mới 7%. Hai dòng trong tệp `phase5-sales.csv` ghi phí lần lượt là 5.000 và 7.000 VND. Tổng thực nhận bằng 95.000 + 93.000 = 188.000 VND.

Cả hai dòng có cùng mã bản chụp. Giá trị ở cột `snapshot_id` trùng với mã tài nguyên của lần xuất báo cáo trong Hình 5.9. Nhóm trích bốn cột từ nhật ký để đối chiếu.

![Hình 5.9 Nhật ký xuất báo cáo theo mã bản chụp](technical-system-assets/demo/report-export-audit.png)

Kịch bản bốn vai trò ở Hình 5.6 và Hình 5.7 dùng một đơn mua hai vé với mức phí 5% cho cả đơn. Vì vậy, cùng doanh số 200.000 VND, số tiền đối soát của kịch bản đó là 190.000 VND.

### 5.5. Demo xuyên suốt bốn vai trò

#### Chuẩn bị dữ liệu

Mở bốn hồ sơ trình duyệt cho nhà tổ chức, quản trị viên, khách hàng và nhân viên soát vé. Chuẩn bị tài khoản đã xác minh, tổ chức đã được duyệt, nhân viên và tài khoản nhận tiền theo TC-01, TC-02 và TC-05 đến TC-07 của hướng dẫn nghiệm thu.

Tạo sự kiện tên “Workshop” với hạn mức 20 vé, bắt đầu sau một giờ, kéo dài 30 phút. Mở bán ngay và dừng bán trước giờ bắt đầu năm phút. Giá mỗi vé 100.000 VND, tối đa bốn vé mỗi đơn. Dùng QR thanh toán mô phỏng, phí nền tảng 5% và phí cổng bằng 0.

#### Kịch bản và kết quả mong đợi

| Bước và vai trò | Thao tác | Kết quả cần quan sát |
| --- | --- | --- |
| 1. Nhà tổ chức | Nhập lịch, địa điểm, điều khoản, ảnh, hạng vé và gửi duyệt. | Sự kiện chờ duyệt. Khách chưa tìm thấy Workshop. |
| 2. Quản trị viên, nhà tổ chức | Duyệt, công bố và phân công nhân viên. | Sau đồng bộ, khách tìm thấy Workshop. Nhân viên thấy sự kiện được giao. |
| 3. Khách hàng | Chọn hai vé, chấp nhận điều khoản và đặt vé. | Đơn 200.000 VND có hạn giữ. Còn 18 vé khả dụng. |
| 4. Khách hàng | Thanh toán, mở từng vé và tải PDF. | Đơn CONFIRMED, có hai mã riêng. Tải lại vẫn thấy cùng mã. |
| 5. Nhân viên | Quét vé đầu hai lần bằng hai yêu cầu mới. Tra cứu rồi xác nhận vé thứ hai. | Lần quét thứ hai báo đã dùng. Chỉ sau khi xác nhận thủ công mới đủ hai lượt vào. |
| 6. Nhà tổ chức | Mở báo cáo, chọn kỳ có đơn trên và xuất CSV bán hàng. | Một dòng đơn, hai vé. Tỷ lệ tham dự 100%, tỷ lệ bán 10%. |
| 7. Quản trị viên | Lọc nhật ký theo mã bản chụp trong CSV. | Sau đồng bộ, thấy hành động xuất báo cáo và đúng mã tài nguyên. |
| 8. Nhà tổ chức | Yêu cầu đối soát trước và sau khi sự kiện kết thúc. | Bị chặn khi chưa kết thúc. Khi đủ điều kiện, có một đợt PENDING. |
| 9. Quản trị viên | Kiểm tra nơi nhận, nhập lý do, xử lý và ghi kết quả PAID. | PROCESSING rồi SETTLED. Chỉ chi một lần 190.000 VND. |

*Bảng 5.5 Kịch bản demo và kết quả mong đợi*

#### Đối chiếu kết quả chi trả

Ở bước 9, dùng một mã tham chiếu mô phỏng duy nhất, chẳng hạn `MOCK-SETTLEMENT-PTIT01-001`. Đối chiếu số tiền trên hai màn hình của nhà tổ chức và quản trị viên. Doanh số 200.000 VND trừ phí 10.000 VND còn 190.000 VND. Tải lại trang để kiểm tra số đợt và mã tham chiếu.

Khi thời gian trình bày có hạn, có thể chuẩn bị thêm một sự kiện đã kết thúc với cùng số lượng vé và mức phí để minh họa bước 8 và 9. Cần chỉ rõ mã sự kiện lúc chuyển dữ liệu.

#### Hai quản trị viên cùng sửa lịch nhắc

Mở hai thẻ ở cùng phiên bản cấu hình 24 giờ. Trên thẻ thứ nhất, nhập lý do và lưu 48 giờ. Trên thẻ thứ hai, thử lưu 72 giờ. API phải trả HTTP 409 với mã STALE_VERSION. Tải lại thẻ thứ hai để kiểm tra giá trị 48 giờ và tra nhật ký để xác nhận chỉ có một lần thay đổi.

#### Demo khi thanh toán bị gián đoạn

Với sự kiện khác chỉ còn hai vé, khách A đặt cả hai rồi rời trang trước khi chọn cách trả tiền. Khách B thấy hạng vé đã hết. Sau mốc `expiresAt`, mở chi tiết đơn hoặc chờ tác vụ quét. Khi đơn chuyển EXPIRED và hạng vé còn trong giờ bán, khách B đặt được cả hai vé.

Lặp lại với một lần thanh toán FAILED trước hạn. Khách A vẫn giữ cả hai vé và có thể thử thanh toán lại hoặc hủy đơn khi đủ điều kiện. Nếu khách hủy, đơn chuyển CANCELLED và cả hai vé được trả về kho.

### 5.6. Khả năng mở rộng và hướng phát triển

Trong phép thử 100 người cùng đặt chiếc vé cuối, một người giữ được vé và 99 người nhận thông báo hết vé. Kết quả này trả lời câu hỏi về bán vượt hạn mức. Khả năng đáp ứng 5.000 người dùng đồng thời và các ngưỡng P95 ở Bảng 1.3 vẫn cần được đo.

**Khi mở bán.** OrderService giữ khóa trên bản ghi sự kiện trong lúc chờ Finance báo phí. Khách chọn các hạng vé khác nhau của cùng một sự kiện vẫn có thể phải chờ nhau dù nhóm tăng số bản sao Commerce.

**Khi mở cổng.** Admission khóa cùng một dòng `event_gates` cho các vé của một sự kiện. Tác vụ phát vé cũng giữ khóa này trong lúc tra liên hệ tại Identity. Nhóm cần đo riêng thời gian đợi khóa và thời gian gọi Identity khi có khách mua sát giờ vào cửa.

Ở mỗi mức tải, nhóm sẽ giữ cùng tỷ lệ thao tác và ghi thông lượng, tỷ lệ lỗi, P95 cùng thời gian chờ khóa.

| Kịch bản đề xuất | Mục tiêu và cách đo |
| --- | --- |
| Tìm kiếm sự kiện | P95 đọc ≤ 500 ms. Tăng số bản sao Discovery, so sánh thông lượng, kết nối và tải PostgreSQL. |
| Đặt vé tập trung và phân tán | P95 đặt vé ≤ 1.000 ms. Giữ nguyên tổng số vé, phân bố khách vào một hoặc nhiều sự kiện. Đo riêng thời gian chờ khóa và thời gian chờ báo phí. |
| Phát vé và gửi thư | P95 từ lúc xác nhận đơn đến khi đủ vé ≤ 30 giây. Đo lượng tin chưa đọc trên Kafka, số đơn chờ phát vé tại Admission và số thư chờ gửi tại Notification. |
| Soát vé tại cổng | P95 soát vé ≤ 1.000 ms. Dùng hai thiết bị quét vé khác nhau và quét trùng. Đối chiếu số lượt vào cửa. |

*Bảng 5.6 Kịch bản thử tải và căn cứ điều chỉnh tài nguyên*

Số phân vùng Kafka giới hạn số tiến trình đọc song song trong một nhóm. Nếu bản tin đến đúng lúc mà số yêu cầu phát vé PENDING tại Admission vẫn tăng, nhóm cần đo tốc độ phát vé và thời gian chờ khóa trước khi tăng số tác vụ chạy song song.

Các bước thử nghiệm tiếp theo gồm quét QR trên thiết bị thật, diễn tập khôi phục dữ liệu và đối chiếu giao dịch với nhà cung cấp thanh toán.

## Kết luận

Trong tình huống hai khách cùng muốn mua những vé cuối, thời hạn giữ vé quyết định ai còn quyền mua. Nhóm đặt đơn và tồn kho trong cùng một giao dịch tại Commerce. Nếu việc tạo đơn thất bại, thay đổi tồn kho được hoàn tác. Nếu khách bỏ dở, hệ thống trả vé khi đến hạn.

Một khoản tiền vẫn có thể về sau thời điểm đó. Khi ấy, khách khác có thể đã giữ những vé vừa được trả về. Payment lưu khoản thu cho quản trị viên đối chiếu, còn Commerce giữ nguyên trạng thái hết hạn của đơn cũ. Cách xử lý này cũng giải thích vì sao Admission chỉ phát vé sau khi nhận xác nhận đơn từ Commerce.

Trong lần thử với bốn vai trò, khách trả 200.000 VND cho hai vé. Nhân viên quét vé đầu hai lần, sau đó tra cứu và xác nhận vé thứ hai. Nhà tổ chức thấy hai lượt vào cửa, đúng bằng số vé đã dùng. Sau khi trừ 10.000 VND phí nền tảng, số tiền trên báo cáo và kết quả đối soát cùng là 190.000 VND.

Điều nhóm phải cân nhắc khi tách dịch vụ là thời điểm người dùng có thể tin vào dữ liệu đang xem. Nhân viên soát vé cần quyết định ngay tại Admission. Nhà tổ chức có thể chờ báo cáo đồng bộ, nhưng các trang và tệp xuất phải khớp nhau. Vì vậy, nhóm dùng khóa giao dịch ở cổng và lưu bản chụp cho từng báo cáo. Chi phí chờ khóa khi nhiều khách đến cùng lúc là phần còn phải đo trên thiết bị thực.

## Tài liệu tham khảo

- Lâm Duy Quý (2026). Kiến trúc và thiết kế phần mềm. Học viện Công nghệ Bưu chính Viễn thông. Bài 01, Khái niệm cơ bản kiến trúc phần mềm (B1.pdf). Bài 02, Mô hình kiến trúc và thiết kế thành phần (B2.pdf). Bài 03, Nhóm mẫu thiết kế khởi tạo (B3.1.pdf).
- [Erich Gamma, Richard Helm, Ralph Johnson và John Vlissides (1995). Design Patterns: Elements of Reusable Object-Oriented Software. Addison-Wesley.](https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610)
- [Robert C. Martin (2003). Agile Software Development, Principles, Patterns, and Practices. Prentice Hall, phần II.](https://www.informit.com/store/agile-software-development-principles-patterns-and-practices-9780135974445)
- [Martin Fowler (2003). Patterns of Enterprise Application Architecture. Addison-Wesley, các mục Repository và Service Layer.](https://www.informit.com/store/patterns-of-enterprise-application-architecture-9780321127426)
- [arc42. Template Overview, mục 5, 6 và 7.](https://arc42.org/overview)
- [Simon Brown. The C4 model. Container diagram.](https://c4model.com/diagrams/container)
- [Simon Brown. The C4 model. Component diagram.](https://c4model.com/diagrams/component)
- [Simon Brown. The C4 model. Dynamic diagram.](https://c4model.com/diagrams/dynamic)
- [Microsoft Azure Architecture Center. Design interservice communication for microservices.](https://learn.microsoft.com/en-us/azure/architecture/microservices/design/interservice-communication)
- [Microsoft Azure Architecture Center. CQRS Pattern.](https://learn.microsoft.com/en-us/azure/architecture/patterns/cqrs)
- [Martin Fowler. CQRS, 2011.](https://martinfowler.com/bliki/CQRS.html)
- [AWS Prescriptive Guidance. Transactional outbox pattern.](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
- [Chris Richardson. Idempotent Consumer. Microservices.io.](https://microservices.io/patterns/communication-style/idempotent-consumer.html)
- [Apache Kafka 3.9. Design, mục Message Delivery Semantics.](https://kafka.apache.org/39/design/design/)
- [Spring Framework 6.2. RestClient.Builder, tài liệu API.](https://docs.spring.io/spring-framework/docs/6.2.x/javadoc-api/org/springframework/web/client/RestClient.Builder.html)
- [PostgreSQL 16. Transaction Isolation, mục 13.2.2.](https://www.postgresql.org/docs/16/transaction-iso.html)
- [PostgreSQL 16. Explicit Locking, mục 13.3.2 và 13.3.5.](https://www.postgresql.org/docs/16/explicit-locking.html)
- [PlantUML. Command Line.](https://plantuml.com/command-line)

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

*Bảng A.1 Schema identity*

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

*Bảng A.2 Schema organization*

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

*Bảng A.3 Schema event_commerce*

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

*Bảng A.4 Schema payment*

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

*Bảng A.5 Schema ticket_admission*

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

*Bảng A.6 Schema finance*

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

*Bảng A.7 Schema discovery*

### Schema notification

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `inbox` | id | Mã bản tin đã được tiếp nhận để gửi thư. |
| `email_deliveries` | order_id | Thư xác nhận đơn, lịch gửi lại, lúc gửi hoặc bỏ qua. |
| `ticket_deliveries` | order_id + kind | Thư READY hoặc CANCELLED và thời điểm bỏ qua. |
| `operations_deliveries` | obligation_key + user_id | Thư vận hành, người nhận và thời điểm bỏ qua nếu có. |

*Bảng A.8 Schema notification*

### Schema admin_audit

| Bảng | Khóa đáng chú ý | Nội dung |
| --- | --- | --- |
| `settings` | key, giới hạn bởi CHECK | Cấu hình reminderLeadHours và supportEmail. |
| `audit_records` | source + id | Bản sao nhật ký, phân biệt theo nguồn và mã. |
| `source_cursors` | source | Tiến độ và lỗi đồng bộ nhật ký. |

*Bảng A.9 Schema admin_audit*
## Phụ lục B. Đối chiếu thiết kế với kiểm thử

### B.1. Từ quy tắc nghiệp vụ đến phương thức kiểm thử

Có thể tìm các lớp dưới đây trong thư mục `src/test/java` của từng dịch vụ tại `backend/services`. Mã quy tắc ở cột đầu lấy từ `docs/02-business-rules.md`, tương ứng với Bảng 1.5 và Bảng 1.7.

#### Phát hành và soát vé

Lớp `TicketIntegrationTest` thuộc `ticket-admission-service`. Các ca dưới đây gọi lớp nghiệp vụ với cơ sở dữ liệu thử nghiệm và giả lập phản hồi từ dịch vụ nguồn.

| Quy tắc | Phương thức kiểm thử | Dấu hiệu cần kiểm tra |
| --- | --- | --- |
| ETK-R02 | concurrentIssuancePreservesUnitUniqueness | Hai tác vụ phát cùng đơn, chỉ có hai vé cho hai đơn vị đã mua. |
| ETK-R02 | confirmedUnitsIssueExactlyOnceWithOpaqueStableQr | Khi xử lý lại, mã QR của mỗi vé giữ nguyên. |
| CHK-R04 | simultaneousScansYieldOneFreshAdmissionAndStatsCountOnce | Hai yêu cầu mới chỉ tạo một lượt vào cửa. |
| CHK-R07 | requestReplayIsExplicitAndChangedPayloadConflicts | Cùng nội dung trả kết quả cũ. Thay nội dung gây xung đột. |
| CHK-R05 | lookupDoesNotConsumeAndManualConfirmationUsesSameGuard | Lệnh tra cứu chưa dùng vé. Lệnh xác nhận mới ghi lượt vào. |
| EVT-R07, CHK-R04 | cancellationAndScanRaceCannotCreateAdmissionAfterFence | Sau khi khóa cổng, hệ thống không ghi nhận lượt vào mới. |

*Bảng B.1 Phép thử về phát hành, quét vé và hủy sự kiện*

#### Giới hạn của phép thử

TicketIntegrationTest và ReportingIntegrationTest tắt nhận tin Kafka. OperationsIntegrationTest tắt lịch đọc nhật ký. Các lớp này kiểm tra xử lý bên trong dịch vụ. Để đối chiếu dữ liệu thực sự đi qua nhiều dịch vụ, nhóm dùng thêm màn hình, tệp CSV và nhật ký trong mục 5.4.

### B.2. Báo cáo, cấu hình và nhật ký

Ba dòng đầu của Bảng B.2 thuộc lớp `ReportingIntegrationTest` của `discovery-service`. Hai dòng cuối thuộc `OperationsIntegrationTest` của `admin-operations-service`.

| Quy tắc | Phương thức kiểm thử | Dấu hiệu cần kiểm tra |
| --- | --- | --- |
| RPT-R13, RPT-R14 | snapshotPaginationAndCsvAgreeEvenWhenNewOrdersArrive | Đơn đến sau lúc chụp chưa xuất hiện trong các trang và CSV của bản cũ. |
| RPT-R13 | snapshotCannotBeReusedAcrossActorScopeFilterOrRevokedMembership | Không đọc lại được bản chụp khi khác người, khác bộ lọc hoặc mất quyền. |
| RPT-R14 | halfOpenPeriodTimezoneAndQuotaDenominatorAreExplicit | Tính từ đầu kỳ đến trước cuối kỳ theo múi giờ đã chọn. Tỷ lệ bán dùng hạn mức. |
| ADM-R07 | approvedSettingsHaveVersionAndAuditWhileUnknownAndInvalidCannotWrite | Giá trị sai và phiên bản cũ bị từ chối. Lần lưu thành công có nhật ký. |
| Nhật ký | auditDeduplicatesRedactsAndKeepsImmutableCanonicalCopy | Bản ghi lặp giữ nguyên dữ liệu đã che của lần tiếp nhận đầu tiên. |

*Bảng B.2 Phép thử về báo cáo và quản trị*

#### Hồ sơ dùng để đối chiếu

**Ngày 21/11/2026.** Trong `output/playwright/uat-four-roles`, các ảnh số 17, 18, 21 và 24, tệp `summary.json` và `revenue-final.csv` ghi lại ca một đơn hai vé. Nhóm dùng video thay cho camera và điều chỉnh mốc thời gian của sự kiện thử để đi qua các giai đoạn trong một buổi.

**Ca thay đổi phí.** Trong `output/playwright`, đối chiếu `phase5-sales.csv` với ảnh `phase5-settings-390.png`, `phase5-audit-390.png` và `ui-polish/admin-audit-logs-1440.png`. Tệp doanh thu chứa hai đơn bán ở hai mức phí.

**Ngày 22 và 24/12/2026.** Các hồ sơ trong `docs/plans/completed` gồm `2026-12-22-playwright-test-design.md`, `2026-12-22-d79f468-regressions.md` và `2026-12-24-ptit-report-alignment.md`. Kết quả Gradle của mỗi dịch vụ nằm trong `build/test-results/test` và có thể thay đổi sau lần chạy mới.

### B.3. Kiểm thử từ đăng nhập đến đối soát

Các lớp kiểm thử được đặt trong từng dịch vụ. Chẳng hạn, khi một khách báo rằng đã chuyển tiền mà chưa có vé, cần kiểm tra cả khoản thu bên Payment lẫn trạng thái đơn bên Commerce.

| Quy tắc | Lớp và phương thức kiểm thử | Kết quả cần kiểm tra |
| --- | --- | --- |
| IDN-R07 | IdentityIntegrationTest · logoutRevokesTheAlreadyIssuedAccessToken | Sau khi đăng xuất, mã truy cập cũ bị từ chối. |
| ORG-R03 | OrganizationIntegrationTest · admissionChecksLiveMembershipAssignmentOrganizationAndEmail | Quyền soát vé phụ thuộc vào phân công và trạng thái thành viên hiện hành. |
| BR-05 | OrderIntegrationTest · hundredSimultaneousBuyersCompeteForExactlyOneFinalTicket | Khi 100 khách cùng đặt chiếc vé cuối, chỉ một đơn giữ được vé. |
| ORD-R08 | OrderIntegrationTest · reserveSnapshotsAndReplayWithoutExtendingExpiry | Gửi lại yêu cầu không kéo dài hạn giữ. |
| ORD-R07 | OrderIntegrationTest · freeConfirmAndReplayConsumeExactlyOnce | Xác nhận lặp một đơn miễn phí chỉ chuyển phần giữ thành số đã bán một lần. |
| PAY-R04 | PaymentIntegrationTest · concurrentCallbackDeliveriesHaveOneBusinessEffect | Nhiều lần báo kết quả cùng lúc chỉ tạo một giao dịch. |
| PAY-R08 | PaymentIntegrationTest · lateSuccessCaseDoesNotPretendApplied | Khoản thu muộn được ghi nhận để rà soát. |
| PAY-R08 | OrderIntegrationTest · lateCollectionNeverReacquiresReleasedStock | Đơn hết hạn không giữ lại số vé đã trả về kho. |
| NTF-R01 | NotificationIntegrationTest · smtpFailureKeepsObligationForRetryWithoutOrderMutation | Công việc gửi thư được giữ lại sau lỗi. Đơn vẫn ở trạng thái cũ. |
| BR-24 | SettlementIntegrationTest · concurrentRequestsCannotClaimTheEventTwice | Hai yêu cầu đồng thời vẫn chỉ tạo một đợt đối soát cho sự kiện. |

*Bảng B.3 Các phép thử liên quan đến đơn hàng và dịch vụ phối hợp*

Hai phép thử PAY-R08 kiểm tra cùng một tình huống từ hai phía. Payment ghi nhận khoản thu muộn, còn Commerce giữ nguyên số vé đã trả về kho. Trong kịch bản ở mục 5.5, nhóm dùng giao diện của bốn vai trò để đối chiếu dữ liệu giữa các dịch vụ.

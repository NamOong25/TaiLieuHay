# Backend Spring Boot TaiLieuHay

## Chạy trên máy

Cần Java 21, Maven và MariaDB. Mở [create-database.sql](create-database.sql) trong HeidiSQL và chạy bằng kết nối có quyền tạo cơ sở dữ liệu. Cấp cho tài khoản kết nối của ứng dụng quyền đọc, ghi và chạy migration trên cơ sở dữ liệu `tailieuhay`. Khi khởi động, Flyway tạo bảng `accounts` trong cơ sở dữ liệu này.

Chạy các lệnh sau trong thư mục `backend`. Thay `tailieuhay` ở biến `TAI_LIEU_HAY_DB_USER` bằng tên người dùng MariaDB mà bạn đã cấp quyền.

```powershell
$env:TAI_LIEU_HAY_DB_URL = 'jdbc:mariadb://127.0.0.1:3306/tailieuhay'
$env:TAI_LIEU_HAY_DB_USER = 'tailieuhay'
$env:TAI_LIEU_HAY_DB_PASSWORD = [System.Net.NetworkCredential]::new('', (Read-Host 'Mật khẩu MariaDB' -AsSecureString)).Password
mvn spring-boot:run
```

Bạn cũng có thể mở `pom.xml` trong IntelliJ và chạy `TaiLieuHayApplication` với ba biến môi trường trên. Backend mặc định dùng cổng `8080`. Sau đó chạy [giao diện React](../frontend/README.md) ở terminal khác.

## Tài khoản quản trị viên

Tạo tài khoản trên trang đăng ký. Trong HeidiSQL, chạy câu lệnh dưới đây trên cơ sở dữ liệu `tailieuhay` và thay tên bằng tài khoản bạn vừa tạo. Nếu đã đăng nhập, tải lại trang `/admin` để nhận vai trò mới.

```sql
UPDATE tailieuhay.accounts
SET role = 'ADMIN'
WHERE username = 'ten_tai_khoan';
```

Tài khoản đăng ký qua web mặc định có vai trò `MEMBER`. Spring Security giữ phiên ở máy chủ và dùng cookie `HttpOnly`. Phiên hết hạn sau 30 phút không hoạt động hoặc khi backend khởi động lại. Khi triển khai qua HTTPS, đặt `TAI_LIEU_HAY_SECURE_COOKIE=true` và chuyển tiếp `/api` qua cùng địa chỉ với frontend để trình duyệt gửi cookie phiên.

Tài khoản mới bắt đầu với quyền **Chặn**. Vào `/admin` → **Tài khoản** → **Chỉnh quyền** và chọn **Cho phép** để cấp quyền xem. Tài khoản chọn **Theo vai trò** dùng quyền mặc định của vai trò. Quyền đã cấp cho tài khoản hiện có được giữ trong MariaDB. Spring Boot kiểm tra quyền trên mỗi yêu cầu mở video.

## Video bài học

Đặt JSON mã bài học → mã video YouTube trong biến `TAI_LIEU_HAY_YOUTUBE_LESSON_IDS` của service Spring Boot trên Railway. Khi phát triển trên máy, có thể lưu biến này trong `backend/.env.local` và khởi động lại Spring Boot. Spring Boot trả mã của từng bài qua `/api/lessons/{lessonId}/playback` sau khi xác thực phiên và quyền xem.

Bộ **ETS 2022 – Test 1** đọc 13 tệp MP4 từ thư mục `.data/videos` ở gốc dự án. Tên mỗi tệp là mã bài học, ví dụ `ets-2022-test-1-part-1.mp4` và `ets-2022-test-1-part-7-phan-1.mp4`. Nếu khởi động backend với thư mục làm việc khác `backend`, đặt `--tailieuhay.video-directory` trỏ đến thư mục chứa video. Thư mục `.data` được Git bỏ qua.

Frontend phát video lưu trên máy qua `/api/lessons/{lessonId}/video` trên cùng địa chỉ web. Backend kiểm tra quyền của phiên đăng nhập khi trình duyệt mở video và khi yêu cầu thêm dữ liệu để tua.

## Kiểm thử

Dùng `mvn test` để chạy kiểm thử tài khoản với H2. Để chạy cùng bài kiểm thử trên một cơ sở dữ liệu MariaDB dành riêng cho kiểm thử, đặt `TAI_LIEU_HAY_TEST_DB_URL`, `TAI_LIEU_HAY_TEST_DB_USER` và `TAI_LIEU_HAY_TEST_DB_PASSWORD` trước khi chạy.

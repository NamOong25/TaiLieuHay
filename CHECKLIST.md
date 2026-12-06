# Checklist triển khai TaiLieuHay

File này theo dõi tiến độ từ thiết kế giao diện đến triển khai và kiểm thử. Đánh dấu `[x]` khi đầu việc đã hoàn thành. Ảnh mẫu và giao diện chạy trên web được theo dõi riêng.

Thứ tự thực hiện: hoàn thành và kiểm tra giao diện trước, sau đó triển khai lần lượt các phần từ mục 2 đến mục 6. Chỉ bắt đầu dựng giao diện khi đã chốt mẫu và có tín hiệu “go”.

## 1. Giao diện

### Ảnh mẫu đã có

- [x] Trang chủ với video nổi bật và lối vào danh sách khóa học.
- [x] Trang danh sách khóa học với ô tìm kiếm và bộ lọc theo mục tiêu TOEIC.
- [x] Trang xem bài học với trình phát, danh sách bài học và điều hướng bài trước, bài tiếp theo.
- [x] Trang đăng ký và trang đăng nhập bằng tên đăng nhập và mật khẩu.
- [x] Trang quản trị với danh sách tài khoản, chỉnh vai trò và cấp quyền xem video.
- [x] Mẫu quản trị có lịch sử video theo tên đăng nhập, thời gian xem thực tế, độ dài video và lần xem gần nhất.

### Dựng giao diện trên web

- [x] Cập nhật trang chủ, danh sách khóa học và trang xem bài học theo ảnh mẫu.
- [x] Dựng trang đăng ký và đăng nhập.
- [x] Dựng trang quản trị tài khoản, vai trò, quyền xem và lịch sử xem.
- [x] Dựng trạng thái dành cho người chưa đăng nhập và tài khoản chưa được cấp quyền xem.
- [x] Kiểm tra giao diện trên máy tính và điện thoại, giữ phối màu đỏ rượu và kem.

Đã kiểm tra sáu trang ở độ rộng 1440, 390 và 360 px, gồm tìm kiếm, bộ lọc, chuyển bài, biểu mẫu và thao tác quản trị minh họa. Giao diện dùng logo chim do người dùng cung cấp. Tài khoản và lịch sử xem trong bản giao diện là dữ liệu mẫu.

### Chuyển giao diện sang React

- [x] Chuyển trang chủ, khóa học, bài học, đăng nhập, đăng ký và quản trị sang React.
- [x] Dùng lại logo, ảnh và CSS, kiểm tra liên kết cũ và điều hướng giữa các trang.
- [x] Đóng gói bản React và kiểm tra trên Chromium ở độ rộng 1440, 390 và 360 px.
- [x] Kết nối giao diện React với API đăng ký, đăng nhập và đăng xuất của Spring Boot.
- [x] Làm lại trang chủ TaiLieuHay với chuyển cảnh theo chủ đề và lối vào các danh mục học.

Kiến trúc hiện dùng React và Spring Boot, với MariaDB cho tài khoản, vai trò và quyền xem.

## 2. Đăng ký và đăng nhập

- [x] Cho phép đăng ký bằng tên đăng nhập duy nhất và mật khẩu, dùng tài khoản riêng của TaiLieuHay.
- [x] Lưu mật khẩu dưới dạng băm, kiểm tra đăng nhập, duy trì phiên và hỗ trợ đăng xuất.
- [x] Bảo vệ trang và các thao tác quản trị bằng vai trò quản trị viên.

### Spring Boot và MariaDB

- [x] Thêm script tạo cơ sở dữ liệu `tailieuhay`, cấu hình MariaDB và migration tạo bảng `accounts`.
- [x] Triển khai đăng ký, đăng nhập, phiên, đăng xuất và quyền quản trị bằng Spring Security.
- [x] Kiểm thử API bằng MockMvc với H2, chạy SQL tạo bảng trên MariaDB và kiểm tra luồng React trên Chromium với API mô phỏng.
- [x] Kiểm tra Spring Boot kết nối JDBC tới MariaDB 12.2 trên máy và Flyway áp dụng migration V1 tạo bảng `accounts`.

## 3. Quản lý tài khoản và quyền xem video

- [x] Cho quản trị viên tìm tài khoản theo tên đăng nhập và đổi vai trò.
- [x] Cho quản trị viên thiết lập quyền xem mặc định theo vai trò và cấp hoặc thu hồi quyền riêng cho từng tài khoản.
- [x] Áp dụng quyền riêng trước quyền mặc định theo vai trò và hiển thị quyền xem thực tế trong danh sách tài khoản.
- [x] Kiểm tra quyền xem trên máy chủ dựa vào tài khoản đang đăng nhập trước khi cấp quyền phát video.
- [x] Đọc vai trò hiện tại từ cơ sở dữ liệu để F5 nhận quyền mới trong cùng phiên đăng nhập.

Đã kiểm thử API với MockMvc và H2 cho cấp quyền, chặn, thứ tự ưu tiên và cập nhật quyền trong cùng phiên. Đã kiểm tra SQL migration V2 trên MariaDB 12.2 với dữ liệu V1 có sẵn. Gắn nguồn video và ghi lịch sử xem thuộc mục 4 và mục 5.

## 4. Video và trình phát

- [x] Thêm menu Khóa học với bốn nhóm: TOEIC 2022, TOEIC 2023, Chiến Thuật Làm Bài và Ôn Ngữ Pháp.
- [x] Gắn video thử ETS 2022 · Test 1 · Part 1 từ tệp MP4 lưu trên máy. Kiểm thử xác thực, quyền xem và yêu cầu tua ở API.
- [x] Đối chiếu và gắn đủ 13 video ETS 2022 · Test 1 từ thư mục trên máy. Kiểm tra thứ tự, liên kết bài trước và bài tiếp theo, quyền xem và tua qua API.
- [ ] Đối chiếu danh sách video trên Drive với từng khóa học và bài học.
- [ ] Kiểm tra phương án phát video có thể xác thực quyền truy cập và ghi nhận thời gian phát thực tế.
- [ ] Gắn video vào đúng bài học và kiểm tra phát, chuyển bài trước và chuyển bài tiếp theo.

Khi gắn video, lấy số Part từ tên tệp và đặt tên hiển thị từ `Part 1` đến `Part 7`. Nếu tên tệp có số phần, thêm `Phần N` sau Part. Ví dụ, `PART 7 (PHẦN 1).ts` hiển thị là `Part 7 Phần 1`. Tên bộ đề, năm và Test nằm ở danh mục khóa học.

## 5. Lịch sử xem theo tài khoản

- [ ] Ghi nhận thời gian phát của từng video theo tài khoản đang đăng nhập, cộng dồn qua các lần xem và lưu thời điểm xem gần nhất.
- [ ] Bỏ qua thời gian tạm dừng, chờ tải và phần video bị tua qua khi tính thời gian xem thực tế.
- [ ] Cho quản trị viên mở lịch sử theo tên đăng nhập để xem từng video, thời gian xem thực tế, độ dài video và lần xem gần nhất.

## 6. Kiểm thử và cập nhật tiến độ

- [ ] Kiểm thử trọn luồng đăng ký → đăng nhập → được cấp quyền → xem video → quản trị viên kiểm tra lịch sử xem.
- [ ] Kiểm thử tài khoản chưa có quyền, bị thu hồi quyền và người dùng mở trực tiếp bài học.
- [ ] Kiểm thử cách tính thời gian xem khi tạm dừng, tua, xem tiếp và xem lại.
- [ ] Cập nhật checklist và commit bằng tiếng Việt sau mỗi phần hoàn thành.

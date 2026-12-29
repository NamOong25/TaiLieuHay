# Giao diện React TaiLieuHay

Khởi động [backend Spring Boot](../backend/README.md) trước để dùng đăng ký, đăng nhập và đăng xuất. Chạy các lệnh sau từ thư mục gốc của dự án. Vite sẽ in địa chỉ mở giao diện.

```powershell
Set-Location frontend
npm ci
npm run dev
```

Dùng `npm run build` để đóng gói. Logo, ảnh và CSS được dùng chung với giao diện hiện có ở thư mục gốc.

Vite chuyển các yêu cầu `/api` sang Spring Boot tại `http://127.0.0.1:8080`. Nếu backend dùng cổng khác, đặt `TAI_LIEU_HAY_API_TARGET` trước khi chạy Vite. Trang `/admin` yêu cầu vai trò quản trị viên và lưu cấu hình quyền qua Spring Boot vào MariaDB. Khi bấm **Mở bài học**, giao diện lấy thông tin phát từ backend sau khi backend kiểm tra quyền xem. Cấu hình mã YouTube nằm ở [backend](../backend/README.md).

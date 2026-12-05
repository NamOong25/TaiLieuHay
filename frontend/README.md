# Giao diện React TaiLieuHay

Chạy các lệnh sau từ thư mục gốc của dự án. Vite sẽ in địa chỉ mở giao diện.

```powershell
Set-Location frontend
npm ci
npm run dev
```

Dùng `npm run build` để đóng gói. Logo, ảnh và CSS được dùng chung với giao diện hiện có ở thư mục gốc.

Trang đăng nhập và đăng ký kiểm tra biểu mẫu trên trình duyệt. Trang quản trị `/admin` dùng dữ liệu mẫu để thử tìm kiếm, cấp quyền và xem lịch sử. Thao tác trên giao diện React chưa kết nối với Spring Boot hoặc MariaDB. Backend Node.js hiện có có thể tiếp tục chạy riêng từ thư mục gốc.

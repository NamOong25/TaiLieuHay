# TaiLieuHay

Web học TOEIC bằng video với tài khoản riêng của TaiLieuHay.

## React và Spring Boot

- [Chạy backend Spring Boot với MariaDB](backend/README.md)
- [Chạy giao diện React](frontend/README.md)

## Bản Node.js cũ

Dùng Node.js 22.13 trở lên và chạy lệnh dưới đây trong thư mục dự án.

```powershell
node server.mjs
```

Mở [http://127.0.0.1:3000](http://127.0.0.1:3000). Cơ sở dữ liệu SQLite được tạo ở `.data/auth.sqlite`. Git bỏ qua thư mục `.data/` vì chứa thông tin tài khoản và phiên đăng nhập. Máy chủ chỉ lắng nghe trên địa chỉ loopback. Nếu đặt sau reverse proxy HTTPS, cấu hình `TAI_LIEU_HAY_ORIGIN` bằng URL gốc HTTPS của web, giữ nguyên `Host` từ trình duyệt và lưu cơ sở dữ liệu ở thư mục bền vững qua `TAI_LIEU_HAY_DATABASE`.

## Cấp quyền quản trị

Đăng ký tài khoản bạn sẽ dùng để quản trị, rồi chạy lệnh sau trong terminal của máy chủ. Thay `ten_tai_khoan` bằng tên vừa đăng ký.

```powershell
node server.mjs grant-admin ten_tai_khoan
```

Đăng nhập lại rồi chọn **Quản trị** trên thanh điều hướng. Trang quản trị đang hiển thị dữ liệu mẫu cho quyền xem và lịch sử học.

## Kiểm thử

```powershell
node --test server.test.mjs
```

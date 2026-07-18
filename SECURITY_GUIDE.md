# Hướng dẫn Bảo mật Admin Dashboard (Security Guide)

Tài liệu này mô tả chi tiết cơ chế bảo mật, xác thực (Authentication) và phân quyền (Authorization) đang được áp dụng trong ứng dụng quản trị **Admin Dashboard**.

---

## 1. Kiến trúc Bảo mật Tổng quan

Ứng dụng sử dụng cơ chế bảo mật **Cookie-based JWT (JSON Web Token)** để bảo vệ các tuyến đường (routes) quản trị và đảm bảo chỉ những tài khoản có quyền Quản trị viên (`ADMIN`) mới được phép truy cập.

```mermaid
sequenceDiagram
    actor Admin
    participant Browser
    participant Middleware (Next.js)
    participant Page/API (Server)

    Admin->>Browser: Yêu cầu truy cập /admin/dashboard
    Browser->>Middleware: Gửi request kèm Cookie admin_session
    Note over Middleware: Kiểm tra sự tồn tại của Cookie<br/>Giải mã & xác minh JWT bằng SECRET_KEY<br/>Kiểm tra role === 'ADMIN'
    
    alt Không có Cookie hoặc JWT không hợp lệ
        Middleware->>Browser: Redirect 307 về /login (Xóa cookie nếu có)
    else Hợp lệ & là ADMIN
        Middleware->>Page/API: Cho phép đi tiếp (NextResponse.next)
        Page/API->>Browser: Trả về giao diện Admin Dashboard
    end
```

---

## 2. Các thành phần chính

### A. Next.js Middleware (`src/middleware.ts`)
Tất cả các yêu cầu gửi đến các đường dẫn `/admin/...` đều được lọc qua [middleware.ts](file:///Users/nguyenvandu/Downloads/thuctap/admin-dashboard/src/middleware.ts).
- **Nhiệm vụ**:
  - Chặn và bảo vệ tất cả các trang quản trị bắt đầu bằng `/admin`.
  - Tự động chuyển hướng Admin đã đăng nhập từ trang `/login` về `/admin/dashboard`.
  - Tự động dọn sạch Cookie phiên làm việc bị lỗi hoặc không có quyền Admin trước khi redirect về màn hình login.

### B. Giải mã và Xác minh JWT (`src/lib/jwt.ts`)
Sử dụng thư viện mã hóa gọn nhẹ để thực hiện ký và xác minh chữ ký số của Token.
- **Khóa bí mật**: Được cấu hình thông qua biến môi trường `JWT_SECRET` trong file `.env`.
- **Thông tin lưu trữ trong Token (Payload)**:
  ```json
  {
    "userId": "chuỗi_id_người_dùng",
    "email": "admin@example.com",
    "role": "ADMIN"
  }
  ```

### C. Quản lý Phiên làm việc (Session Management)
- Khi đăng nhập thành công qua API `/api/auth/login`, một Cookie HTTP-Only bảo mật tên `admin_session` sẽ được thiết lập trên trình duyệt.
- **Đăng xuất**: Khi người dùng nhấn nút Đăng xuất, API `/api/auth/logout` sẽ xóa Cookie `admin_session` khỏi trình duyệt của người dùng.

---

## 3. Cấu hình Biến Môi trường (Environment Variables)

Để đảm bảo an toàn, các khóa bí mật phải được cấu hình an toàn trong file `.env`:
- `JWT_SECRET`: Chuỗi khóa ký bí mật dùng để tạo chữ ký số cho Token JWT. Khóa này cần đủ dài và phức tạp trong môi trường Production.
- `DATABASE_URL`: Đường dẫn kết nối cơ sở dữ liệu PostgreSQL (cần giới hạn quyền truy cập chỉ cho server Admin Dashboard).

---

## 4. Các điểm lưu ý khi vận hành (Production Best Practices)

1. **Bật cờ Secure trên Cookie**:
   Trong môi trường Production (HTTPS), cấu hình Cookie nên được bật thuộc tính `Secure: true`, `SameSite: 'Lax'`, và `HttpOnly: true` để tránh các cuộc tấn công đánh cắp Cookie qua JavaScript (XSS) hoặc CSRF.
2. **Thay đổi định kỳ `JWT_SECRET`**:
   Khóa bí mật dùng để ký Token nên được cập nhật định kỳ để tránh nguy cơ rò rỉ.

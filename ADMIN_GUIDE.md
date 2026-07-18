# Hướng Dẫn Sử Dụng & Vận Hành Admin Dashboard

Tài liệu này hướng dẫn cách khởi động hệ thống và cách quản lý các tính năng trong trang quản trị **PQ Jobs Admin**.

---

## 1. Hướng Dẫn Khởi Chạy Hệ Thống (Dành cho Lập trình viên)

### Yêu cầu trước khi chạy
- Máy Mac đã cài đặt **Docker** và **Colima** (nếu dùng Colima để chạy Docker daemon).

### Các bước khởi động
1. **Khởi động Docker Daemon (nếu dùng Colima)**:
   ```bash
   colima start
   ```
2. **Khởi động Cơ sở dữ liệu (PostgreSQL & Redis)**:
   ```bash
   cd job-PhuQuoc/docker
   docker compose up -d
   ```
3. **Cập nhật database & nạp dữ liệu mẫu (Chỉ cần chạy lần đầu hoặc khi reset DB)**:
   ```bash
   cd job-PhuQuoc/backend
   npx prisma migrate dev
   ```
4. **Tạo tài khoản Admin**:
   ```bash
   cd admin-dashboard
   npx tsx seed-admin.ts
   ```
5. **Chạy giao diện Admin**:
   ```bash
   cd admin-dashboard
   npm run dev
   ```
   Sau đó mở trình duyệt truy cập: [http://localhost:3000](http://localhost:3000)

### Thông tin đăng nhập Admin mặc định:
- **Email**: `admin@phuquoc.jobs`
- **Mật khẩu**: `password123`

---

## 2. Hướng Dẫn Các Tính Năng Quản Trị

Giao diện Admin được chia thành các phân hệ quản lý chính ở thanh bên trái (Sidebar):

### 2.1. Overview (Tổng quan)
- Hiển thị thống kê tổng hợp của hệ thống (Số lượng người dùng, Tin tuyển dụng, Doanh thu...).
- Theo dõi trạng thái hoạt động trực tuyến của hệ thống.

### 2.2. User Manager (Quản lý người dùng)
- **Danh sách người dùng**: Hiển thị tất cả tài khoản đăng ký trên hệ thống.
- **Tìm kiếm & Lọc**: Tìm kiếm theo Tên/Email và lọc theo Vai trò (Ứng viên, Nhà tuyển dụng, v.v.).
- **Khóa/Kích hoạt tài khoản**:
  - Nút gạt **Active**: Cho phép bật/tắt kích hoạt tài khoản.
  - Nút gạt **Lock**: Khóa tài khoản vi phạm chính sách (khi khóa, người dùng không thể đăng nhập).

### 2.3. Companies (Quản lý công ty)
- **Approval (Duyệt doanh nghiệp)**: Nhấn **Approve** để phê duyệt thông tin doanh nghiệp hợp lệ lên sàn, hoặc **Revoke** để thu hồi quyền nếu phát hiện thông tin giả mạo.
- **Active (Trạng thái hoạt động)**: Bật/tắt trạng thái hoạt động công khai của công ty trên trang web tuyển dụng.

### 2.4. Job Positions (Quản lý tin tuyển dụng)
- **Approve (Duyệt tin)**: Duyệt các tin tuyển dụng mới do nhà tuyển dụng đăng tải để đưa tin lên trạng thái Live (công khai).
- **Close Job (Đóng tin)**: Đóng tin tuyển dụng kèm theo lý do cụ thể (Ví dụ: Tin hết hạn, vi phạm nội dung...).
- **Boost Job (Đẩy tin nổi bật)**: 
  - Cấu hình mức độ ưu tiên (Normal, Bronze, Silver, Gold).
  - Chọn số ngày hiển thị nổi bật (Featured).

### 2.5. Blog Manager (Quản lý bài viết & tin tức)
- **Thêm danh mục (Add Category)**: Tạo các chuyên mục bài viết mới.
- **Viết bài mới (Write Post)**: Soạn thảo bài viết mới bao gồm Tiêu đề, Danh mục, Ảnh đại diện (Thumbnail), Mô tả ngắn và Nội dung chi tiết.
- **Publish (Xuất bản)**: Bật/tắt để cho phép hiển thị bài viết công khai hoặc ẩn đi.
- **Delete (Xóa bài)**: Xóa bài viết vĩnh viễn khỏi hệ thống.

### 2.6. Transactions (Quản lý giao dịch)
- Xem lịch sử thanh toán, mua các gói dịch vụ (đẩy tin, đăng tin VIP) của các nhà tuyển dụng trên hệ thống để đối soát doanh thu.

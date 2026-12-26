# Chợ Mây — Website bán hàng

Dự án website thương mại điện tử của CLB Security. Mục tiêu là xây dựng các chức năng bán hàng cơ bản đồng thời thực hành **Secure by Design**: kiểm soát dữ liệu đầu vào, bảo vệ tài khoản, chống SQL Injection và ngăn leo thang đặc quyền.

**Trạng thái:** Frontend demo đã có; backend PHP + MySQL đang phát triển. Frontend chưa tích hợp hoàn chỉnh với backend, chưa dùng cho dữ liệu thật.

## Công nghệ

- Frontend: React 18, Vite, React Router.
- Backend: PHP, PDO.
- Database: MySQL, InnoDB.
- Trao đổi dữ liệu: HTTP/JSON (đang triển khai).

## Đã làm được

### Chức năng

- Frontend có trang chủ, danh mục, tìm kiếm, chi tiết sản phẩm.
- Có luồng demo cho người mua: hồ sơ, giỏ hàng, đặt hàng và xem đơn.
- Có giao diện demo cho người bán: dashboard, quản lý sản phẩm và đơn hàng.
- Có giao diện demo quản trị: xem sản phẩm, đơn hàng và quản lý thành viên.
- Đã thiết kế schema MySQL cho users, stores, categories, products, orders và order_items.
- Backend đã có kết nối PHP–MySQL bằng PDO, endpoint kiểm tra kết nối DB, helper JSON response và luồng xử lý đăng ký qua Controller/Service.

> Các chức năng mua hàng, seller và admin hiện vẫn chủ yếu là frontend mock/localStorage. Backend thực tế mới đang triển khai, không nên nhầm giao diện demo với API đã hoàn thiện.

## Bảo mật đã triển khai

Các biện pháp dưới đây đã có trong mã nguồn backend hiện tại, chủ yếu ở luồng đăng ký và kết nối database.

| Rủi ro / lỗi bảo mật | Cách đã xử lý |
|---|---|
| **SQL Injection** | Sử dụng PDO Prepared Statements, truyền dữ liệu qua parameter binding thay vì nối trực tiếp input vào câu SQL. Áp dụng cho truy vấn kiểm tra email và INSERT user. |
| **Privilege Escalation / Mass Assignment** | Khi đăng ký, backend cố định role là `buyer` trong câu INSERT, không lấy role từ request. Người dùng không thể tự gửi `role=admin` để tạo tài khoản quản trị. |
| **Type Juggling / Input Type Confusion** | Bật `strict_types=1` và kiểm tra kiểu dữ liệu đầu vào. Các trường email, password, full_name và phone phải là string; JSON root phải là object, không chấp nhận array thay thế. |
| **Đăng ký email trùng** | Chuẩn hóa email về chữ thường, kiểm tra email đã tồn tại và bắt lỗi unique constraint MySQL (duplicate entry) để xử lý trường hợp hai request đăng ký đồng thời. |
| **Mật khẩu lưu plaintext** | Dùng `password_hash()` với `PASSWORD_BCRYPT`, cost 12; database lưu `password_hash`, không lưu mật khẩu gốc. |
| **Input Validation** | Kiểm tra định dạng email, độ dài mật khẩu, họ tên, UTF-8 và định dạng số điện thoại trước khi truy vấn/lưu DB. |
| **Request không hợp lệ / quá lớn** | Chỉ nhận POST và Content-Type JSON; kiểm tra JSON hợp lệ, yêu cầu JSON object, kiểm tra Content-Length và kích thước body thực tế. |
| **Information Disclosure qua lỗi DB** | Lỗi kỹ thuật được ghi server log; response cho client trả thông báo chung, không trả SQL error/stack trace. |
| **Lạm dụng quyền DB** | Backend dùng tài khoản MySQL riêng thay vì root; cấu hình PDO tắt emulate prepares để sử dụng prepared statement native. |
| **Cache dữ liệu nhạy cảm** | JSON response helper đặt `Cache-Control: no-store`. |

### Bảo mật ở frontend demo

- Có kiểm tra ảnh PNG ở trình duyệt (MIME, phần mở rộng, chữ ký file, khả năng giải mã và giới hạn dung lượng).
- Kiểm tra frontend có thể bị bypass bằng cách gửi request trực tiếp. Backend vẫn phải xác thực và kiểm tra file độc lập.
- Role/route guard và dữ liệu localStorage chỉ phục vụ demo, **không phải ranh giới bảo mật**.

## Còn thiếu / cần triển khai

### Chức năng backend
- [ ] Hoàn thiện router và kiểm thử API đăng ký end-to-end.
- [ ] Đăng nhập, logout và xác thực session.
- [ ] API hồ sơ người dùng và kích hoạt gian hàng.
- [ ] API danh mục, sản phẩm và upload ảnh.
- [ ] API giỏ hàng, đặt hàng, quản lý đơn và cập nhật trạng thái.
- [ ] API quản trị thành viên/sản phẩm/đơn hàng.
- [ ] Tích hợp frontend với API thật, thay thế localStorage mock.

### Bảo mật
- [ ] **Authentication:** triển khai login/logout, session ID an toàn, session rotation và timeout.
- [ ] **Authorization:** kiểm tra quyền ở backend trên từng endpoint; kiểm tra quyền sở hữu sản phẩm/đơn hàng để chống IDOR/BOLA.
- [ ] **CSRF:** bổ sung CSRF token cho request thay đổi trạng thái nếu sử dụng cookie session.
- [ ] **Brute Force:** rate limiting, giới hạn đăng nhập sai và logging các lần đăng nhập bất thường.
- [ ] **Upload Security:** kiểm tra nội dung file phía server, giới hạn dung lượng/kích thước ảnh, decode và re-encode; tạo tên file ngẫu nhiên và lưu ngoài web root.
- [ ] **Business Logic:** server tự lấy giá/tồn kho từ DB, tính tổng tiền và tạo đơn trong transaction; không tin giá, tổng tiền, user_id hoặc seller_id do client gửi.
- [ ] **Security Hardening:** HTTPS, CORS allowlist, security headers, quản lý secret và audit log.
- [ ] **Security Testing:** kiểm thử SQL Injection, privilege escalation, IDOR, CSRF, XSS, brute force, upload bypass và race condition.

## Chạy dự án

### 1. Chạy frontend trên máy local

Yêu cầu **Node.js 20 trở lên** và npm.

```bash
# 1. Đi vào thư mục frontend
cd chomay-market-frontend

# 2. Cài dependency
npm install

# 3. Chạy development server
npm run dev
```

Mở URL Vite hiển thị trên terminal, thường là `http://localhost:5173`.

Build bản production và chạy thử:

```bash
npm run build
npm run preview
```

**Cho máy khác trong cùng LAN truy cập:** chạy `npm run dev` (script đã cấu hình `--host 0.0.0.0`), lấy IP LAN của máy chạy frontend rồi truy cập `http://IP_MAY_CHU:5173`. Cần cho phép port 5173 qua firewall. Đây chỉ là frontend; backend và database có host/port riêng.

### 2. Tài khoản demo

| Loại tài khoản | Email | Mật khẩu |
|---|---|---|
| Admin (tài khoản duy nhất được seed) | `admin@chomay.local` | `Admin123!` |
| Người mua | `buyer@chomay.local` | `Buyer123!` |
| Người bán mẫu | `seller@chomay.local` | `Seller123!` |

Tài khoản mới đăng ký từ giao diện demo có role `user` và `isSeller = false`. Đăng nhập bằng tài khoản người mua, vào **Hồ sơ cá nhân → Kích hoạt gian hàng** để chuyển sang giao diện người bán.

> Đây là tài khoản phục vụ demo, không sử dụng các mật khẩu này cho môi trường thật. Role và trạng thái seller ở frontend demo không thay thế việc kiểm tra phân quyền tại backend.

### 3. Chạy backend

Yêu cầu PHP có PDO MySQL và MySQL Server. Tạo database theo schema trong `sql/task2.sql`, sau đó tạo `backend/.env`:

```ini
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=chomay
DB_USER=your_app_user
DB_PASSWORD=your_database_password
```

Chạy PHP development server từ thư mục gốc:

```bash
php -S 127.0.0.1:8000 -t backend/public
```

Kiểm tra kết nối:

```bash
curl -i http://127.0.0.1:8000/health.php
```

## Lưu ý bảo mật

- Không commit `backend/.env`, mật khẩu DB, API key hoặc secret.
- File `sql/tk_php.sql` từng chứa credential dạng plaintext. Cần thay/thu hồi credential đó và loại bỏ khỏi Git history; không chỉ xóa ở commit mới.
- Không dùng root cho tài khoản DB của ứng dụng.
- Không dùng dữ liệu demo/localStorage với mật khẩu hoặc thông tin cá nhân thật.
- Dự án chưa hoàn thiện authentication, authorization và các kiểm soát production; chưa triển khai công khai cho dữ liệu thật.

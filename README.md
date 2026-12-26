# Chợ Mây — Website bán hàng

> Dự án website thương mại điện tử phục vụ học tập và thực hành phát triển phần mềm an toàn trong CLB Security.

**Trạng thái:** Đang phát triển — frontend demo đã có; backend PHP + MySQL đang được triển khai từng phần. Chưa phải hệ thống production và chưa nên sử dụng với dữ liệu/tài khoản thật.

---

## 1. Giới thiệu

Chợ Mây là nền tảng bán hàng trực tuyến hướng tới mô hình nhiều vai trò: khách truy cập, người mua, người bán và quản trị viên. Dự án được phát triển theo hướng ưu tiên bảo mật: phân tách Controller/Service/Database, kiểm tra dữ liệu ở server, hạn chế quyền truy cập database và thiết kế API có xác thực/phân quyền.

Hiện tại frontend và backend chưa được tích hợp hoàn chỉnh. Frontend vẫn có chế độ dữ liệu demo trong `localStorage`; backend đã có nền tảng kết nối MySQL và xử lý đăng ký tài khoản.

## 2. Công nghệ

| Thành phần | Công nghệ |
|---|---|
| Frontend | React 18, Vite, React Router |
| Giao diện | CSS responsive, Lucide React |
| Backend | PHP, PDO |
| Database | MySQL, InnoDB, utf8mb4 |
| Giao tiếp | HTTP API, JSON (đang triển khai) |
| Cấu hình bí mật | Biến môi trường trong `backend/.env` |

## 3. Tính năng sản phẩm

### Khách truy cập
- Xem trang chủ, danh mục, danh sách và chi tiết sản phẩm.
- Tìm kiếm và sắp xếp sản phẩm.
- Đăng ký và đăng nhập trên giao diện demo.

### Người mua
- Quản lý thông tin hồ sơ cơ bản.
- Thêm sản phẩm vào giỏ, thay đổi số lượng.
- Tạo đơn hàng mô phỏng và xem đơn hàng demo của tài khoản.

### Người bán
- Dashboard thống kê cơ bản.
- Thêm, sửa, ẩn/hiện sản phẩm.
- Xem và cập nhật trạng thái đơn hàng mô phỏng có liên quan đến gian hàng.

### Quản trị viên
- Xem sản phẩm và đơn hàng trên giao diện demo.
- Quản lý thành viên ở mức chức năng mô phỏng.
- Không có luồng đăng ký admin công khai trong thiết kế.

**Lưu ý:** Các luồng trên hiện chủ yếu chạy bằng dữ liệu mock/localStorage của frontend. Không được hiểu là các chức năng đã được backend xác thực và lưu trữ an toàn.

## 4. Các biện pháp bảo mật đã triển khai

Phần này phân biệt biện pháp đã có trong mã nguồn với các yêu cầu bảo mật mới chỉ nằm trong thiết kế.

### 4.1. Backend — đã có trong mã nguồn hiện tại

| Biện pháp | Cách triển khai / mục tiêu |
|---|---|
| Strict typing | Dùng `declare(strict_types=1)` trong các thành phần PHP chính để giảm ép kiểu ngầm. |
| Kiểm tra HTTP method | Endpoint đăng ký chỉ chấp nhận `POST`; method khác trả `405`. |
| Kiểm tra Content-Type | Chỉ nhận `application/json` cho request đăng ký; loại bỏ tham số charset trước khi so sánh. |
| Kiểm tra JSON | Dùng `json_decode` với `JSON_THROW_ON_ERROR`; từ chối JSON sai định dạng và JSON không phải object. |
| Giới hạn request body | Có kiểm tra Content-Length và kích thước body thực tế trước khi xử lý. Cần rà soát lại hằng số giới hạn hiện tại để bảo đảm đúng mức dự kiến. |
| Input validation | Kiểm tra kiểu và định dạng email, mật khẩu, họ tên, số điện thoại; giới hạn độ dài và kiểm tra UTF-8 cho họ tên. |
| Password hashing | Dùng `password_hash()` với `PASSWORD_BCRYPT`, cost 12; không lưu mật khẩu dạng plaintext trong bảng users. |
| SQL Injection mitigation | Dùng PDO Prepared Statements và bind tham số thay vì ghép dữ liệu đầu vào trực tiếp vào SQL. |
| Giảm rủi ro type juggling | Kiểm tra kiểu dữ liệu đầu vào, đặc biệt các trường email/password/name/phone phải là chuỗi. |
| Chống đăng ký trùng email | Kiểm tra email đã tồn tại và xử lý thêm lỗi unique constraint của database để tránh race condition. |
| Ngăn tự nâng quyền khi đăng ký | Trường role được cố định thành `buyer` ở câu INSERT; không lấy role từ request đăng ký. |
| Giảm lộ thông tin lỗi | Controller ghi lỗi kỹ thuật vào server log và chỉ trả thông báo lỗi chung `Internal server error` cho client. |
| Chuẩn hóa response | Có helper trả JSON với HTTP status code, `Content-Type` và `Cache-Control: no-store`. |
| Tách tầng xử lý | Controller xử lý HTTP; AuthService xử lý validation/nghiệp vụ; Database quản lý kết nối PDO. Service nhận PDO qua dependency injection. |
| Hạn chế quyền DB | Thiết kế sử dụng tài khoản MySQL riêng cho ứng dụng thay vì dùng root; tài khoản ứng dụng chỉ nên có quyền cần thiết trên database của dự án. |

### 4.2. Database — đã có trong schema

- Bảng người dùng lưu `password_hash`, không thiết kế cột lưu mật khẩu gốc.
- Email có ràng buộc UNIQUE.
- Role và trạng thái tài khoản được giới hạn bằng ENUM.
- Có ràng buộc UNIQUE trên `admin_slot` được sinh từ role nhằm giới hạn tối đa một tài khoản admin.
- Có khóa ngoại giữa users, stores, products, orders và order_items.
- Có CHECK cho giá sản phẩm không âm và số lượng sản phẩm trong đơn lớn hơn 0.
- Dùng InnoDB và utf8mb4.

### 4.3. Frontend demo — giới hạn cần hiểu đúng

- Có kiểm tra ảnh PNG ở phía trình duyệt: phần mở rộng, MIME, chữ ký PNG, khả năng giải mã/vẽ lại ảnh và giới hạn dung lượng.
- Đây chỉ là kiểm tra hỗ trợ trải nghiệm người dùng, **không phải biện pháp bảo mật đủ tin cậy** vì có thể gửi request trực tiếp để bỏ qua frontend.
- Route guard và role trong React chỉ phục vụ điều hướng giao diện. Không thể dùng chúng làm cơ chế phân quyền thật.
- Dữ liệu demo và mật khẩu demo được lưu trong localStorage. Không dùng tài khoản/mật khẩu thật và không triển khai chế độ demo như một hệ thống production.

## 5. Những phần bảo mật còn thiếu / cần hoàn thiện

Các nội dung dưới đây là TODO, không được xem là đã triển khai hoàn chỉnh:

- [ ] Hoàn thiện đăng nhập, logout và xác thực người dùng.
- [ ] Session phía server; cookie `HttpOnly`, `Secure` khi dùng HTTPS, `SameSite` phù hợp; session ID rotation và timeout.
- [ ] CSRF protection cho các request thay đổi trạng thái nếu dùng cookie-based authentication.
- [ ] Authorization tại từng endpoint: buyer, seller, admin; kiểm tra quyền sở hữu sản phẩm/đơn hàng ở backend.
- [ ] Chặn mass assignment: không nhận role, user_id, seller_id, giá hoặc trạng thái đặc quyền từ client nếu không được phép.
- [ ] Hoàn thiện API đăng ký/đăng nhập và tích hợp frontend với backend.
- [ ] Rate limiting / chống brute force cho đăng nhập và đăng ký; cân nhắc lockout hoặc backoff và logging phù hợp.
- [ ] Rà soát chính sách mật khẩu, quy trình đổi/đặt lại mật khẩu và xác minh email.
- [ ] Server-side validation cho mọi endpoint; thống nhất schema và mã lỗi.
- [ ] Upload ảnh an toàn phía server: kiểm tra nội dung file, giới hạn dung lượng/kích thước ảnh, giải mã và re-encode; tên file ngẫu nhiên; lưu ngoài web root hoặc object storage.
- [ ] Tạo đơn hàng bằng transaction; server tự truy vấn giá/tồn kho, tính tổng tiền và cập nhật kho có kiểm soát.
- [ ] Cấu hình HTTPS, CORS allowlist, security headers và quản lý secret an toàn.
- [ ] Logging/audit cho đăng nhập, thay đổi quyền, quản trị và các thao tác nhạy cảm; tránh ghi mật khẩu, session token hoặc secret.
- [ ] Kiểm thử bảo mật: SQL injection, mass assignment/privilege escalation, IDOR, CSRF, XSS, brute force, upload validation và race condition.
- [ ] Rà soát lỗi cú pháp, exception handling và chạy test tự động trước khi triển khai.

## 6. Tiến độ hiện tại

Cập nhật theo mã nguồn và commit trên nhánh `main` tại ngày **27/12/2026**.

### Đã hoàn thành / đã có trong repository
- [x] Dựng frontend React + Vite, giao diện responsive và các trang theo vai trò demo.
- [x] Luồng mua hàng, giỏ hàng, seller và admin ở chế độ mock/localStorage.
- [x] Thiết kế schema MySQL cho users, stores, categories, products, orders và order_items.
- [x] Tạo cấu hình kết nối PHP–MySQL bằng PDO và đọc cấu hình từ `backend/.env`.
- [x] Có endpoint health check để kiểm tra backend có kết nối database hay không.
- [x] Có helper chuẩn hóa JSON response.
- [x] Có AuthService xử lý đăng ký: validate dữ liệu, kiểm tra email, hash mật khẩu và insert user mặc định role buyer.
- [x] Có AuthController nhận request JSON, kiểm tra method/content type/body và trả response theo trạng thái HTTP.
- [x] Có tài liệu API contract định hướng tích hợp frontend/backend.

### Đang triển khai
- [ ] Hoàn thiện và kiểm thử luồng đăng ký end-to-end.
- [ ] Hoàn thiện router/front controller và chuẩn hóa endpoint API.
- [ ] Xây dựng đăng nhập, logout và session.
- [ ] Kết nối các màn hình frontend với API thật thay cho mock/localStorage.

### Chưa triển khai hoặc chưa xác nhận hoàn thành
- [ ] API sản phẩm, danh mục, gian hàng.
- [ ] API giỏ hàng và đơn hàng; transaction, kiểm tra tồn kho.
- [ ] API quản trị và kiểm tra quyền ở server.
- [ ] Upload ảnh sản phẩm ở backend.
- [ ] CSRF, rate limiting, audit log và security headers.
- [ ] Test tự động, kiểm thử bảo mật và triển khai production.

## 7. Cấu trúc thư mục

```text
.
├── backend/
│   ├── public/
│   │   └── health.php
│   └── src/
│       ├── Config/
│       │   └── Database.php
│       ├── Controllers/
│       │   └── AuthController.php
│       ├── Helpers/
│       │   └── Response.php
│       └── Services/
│           └── AuthService.php
├── docs/
│   └── API_CONTRACT.md
├── sql/
│   ├── task2.sql
│   └── tk_php.sql
├── src/
│   ├── components/
│   ├── context/
│   ├── data/
│   ├── pages/
│   └── services/
├── index.html
├── package.json
└── README.md
```

## 8. Cài đặt và chạy frontend

Yêu cầu Node.js và npm.

```bash
npm install
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal (thường là `http://localhost:5173`).

Build production frontend:

```bash
npm run build
npm run preview
```

## 9. Cấu hình và chạy backend

Yêu cầu PHP có extension PDO MySQL và MySQL.

1. Tạo database theo schema trong `sql/task2.sql` sau khi rà soát và sửa các lỗi tên database/collation trong file SQL nếu có.
2. Tạo tài khoản MySQL riêng cho ứng dụng, chỉ cấp quyền cần thiết trên database dự án. Không dùng root trong cấu hình ứng dụng.
3. Tạo file `backend/.env` từ cấu hình mẫu nội bộ:

```ini
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=chomay
DB_USER=your_app_user
DB_PASSWORD=your_database_password
```

4. Đảm bảo `backend/.env` không được commit. File này đã được đưa vào `.gitignore`.
5. Chạy PHP development server từ thư mục gốc:

```bash
php -S 127.0.0.1:8000 -t backend/public
```

6. Kiểm tra kết nối database:

```bash
curl -i http://127.0.0.1:8000/health.php
```

Endpoint health chỉ kiểm tra kết nối database. Luồng đăng ký hiện nằm trong controller/service nhưng cần hoàn thiện định tuyến và kiểm thử trước khi coi là API hoạt động ổn định.

## 10. Cảnh báo bảo mật quan trọng

- **Không commit `.env`, mật khẩu database, secret, API key hoặc dữ liệu người dùng.**
- Repository hiện có file SQL tạo tài khoản DB cần được rà soát vì từng chứa thông tin xác thực dạng plaintext. Hãy thay/thu hồi credential đã lộ, loại bỏ giá trị thật khỏi file và Git history; không chỉ xóa ở commit mới nhất.
- Không dùng tài khoản MySQL root cho ứng dụng web.
- Không dùng dữ liệu demo localStorage để kiểm thử với mật khẩu hoặc thông tin cá nhân thật.
- Chưa triển khai đầy đủ authentication, authorization, CSRF và các kiểm soát production; không đưa website lên môi trường công khai với dữ liệu thật cho đến khi hoàn thiện và kiểm thử các hạng mục này.

## 11. Định hướng phát triển

1. Hoàn thiện authentication và session an toàn.
2. Xây dựng middleware xác thực và authorization phía server.
3. Hoàn thiện API sản phẩm, gian hàng, giỏ hàng và đơn hàng.
4. Tích hợp frontend với backend, loại bỏ dữ liệu mock khi chuyển sang chế độ thật.
5. Bổ sung kiểm thử chức năng, kiểm thử bảo mật và triển khai có HTTPS.

---

**Mục tiêu của dự án:** không chỉ xây dựng một website bán hàng có đầy đủ chức năng cơ bản, mà còn thực hành tư duy Secure by Design — xem xét xác thực, phân quyền, kiểm soát đầu vào, bảo vệ dữ liệu và kiểm thử bảo mật ngay trong quá trình phát triển.

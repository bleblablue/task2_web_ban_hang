# Chợ Mây — Frontend marketplace

Frontend React + Vite cho Task 2 của Security Club. Giao diện hiện chạy độc lập bằng **dữ liệu demo trong localStorage**; chưa kết nối backend và chưa phù hợp để dùng với tài khoản/dữ liệu thật.

## 1. Công nghệ

- React 18 + Vite
- React Router cho điều hướng
- CSS responsive tự viết, Lucide React cho icon
- Chế độ hiện tại: mock frontend, lưu state vào `localStorage` của trình duyệt
- API backend dự kiến: `VITE_API_BASE_URL` (mặc định `http://127.0.0.1:8000/api`)

## 2. Chạy trên máy local

Yêu cầu Node.js 20 trở lên và npm.

```bash
# 1. Giải nén project và đi vào thư mục
cd chomay-market-frontend

# 2. Cài dependency
npm install

# 3. Chạy development server
npm run dev
```

Mở URL Vite in ra, thường là `http://localhost:5173`.

Build bản production:

```bash
npm run build
npm run preview
```

Muốn cho máy khác trong cùng LAN truy cập, chạy `npm run dev` (đã cấu hình `--host 0.0.0.0`), tìm IP LAN của máy chạy frontend và truy cập `http://IP_MAY_CHU:5173`. Firewall của máy chủ phải cho phép port 5173. Đây chỉ là frontend; backend và DB khi được làm sẽ có host/port riêng.

## 3. Tài khoản demo

| Loại | Email | Mật khẩu |
|---|---|---|
| Admin (tài khoản duy nhất được seed) | `admin@chomay.local` | `Admin123!` |
| Người mua | `buyer@chomay.local` | `Buyer123!` |
| Người bán mẫu | `seller@chomay.local` | `Seller123!` |

Tài khoản mới đăng ký luôn có role `user` và `isSeller = false`. Đăng nhập bằng người mua, vào **Hồ sơ cá nhân → Kích hoạt gian hàng** để chuyển sang giao diện người bán.

## 4. Những gì đã có trên frontend

Danh mục sản phẩm: **Tiêu dùng, Thời trang, Mỹ phẩm, Điện tử, Xe cộ**.

### Khách chưa đăng nhập
- Xem trang chủ, danh mục, danh sách và chi tiết sản phẩm.
- Tìm kiếm và sắp xếp sản phẩm.
- Đăng ký tài khoản mới (mặc định người mua), đăng nhập.

### Người mua
- Sửa tên và số điện thoại trong hồ sơ.
- Thêm sản phẩm vào giỏ, đổi số lượng, tạo đơn hàng giả lập.
- Xem danh sách đơn hàng của chính tài khoản đang đăng nhập.
- Kích hoạt gian hàng ngay trong hồ sơ.

### Người bán
- Dashboard thống kê cơ bản.
- Thêm, sửa, ẩn/hiện sản phẩm.
- Xem đơn hàng có sản phẩm thuộc gian hàng và cập nhật trạng thái demo.

### Admin
- Xem toàn bộ đơn hàng.
- Tạo tài khoản thành viên (chỉ tạo role người mua) và xóa tài khoản thành viên.
- Xem toàn bộ sản phẩm.
- Không có form đăng ký admin; tài khoản admin demo đã được seed sẵn.

## 5. Dữ liệu demo và giới hạn bảo mật (đọc kỹ)

- State demo được lưu trong `localStorage` dưới key `chomay_market_demo_v1`. Refresh trình duyệt không mất dữ liệu demo; dữ liệu chỉ nằm trong profile trình duyệt đó, không phải DB và không tự đồng bộ sang máy khác.
- Mật khẩu demo hiện được lưu trong localStorage để mô phỏng đăng nhập. **Không nhập mật khẩu thật, không dùng dữ liệu cá nhân thật và không triển khai bản demo này cho người dùng thật.** Đây là giới hạn có chủ ý của frontend mock; backend phải lưu password hash bằng Argon2id hoặc bcrypt với cấu hình phù hợp.
- Route guard, role và trạng thái seller trong React chỉ giúp điều hướng/giao diện. Người dùng có thể sửa localStorage hoặc gọi API trực tiếp. Backend phải xác thực session và kiểm tra quyền tại từng endpoint.
- Tổng tiền và tồn kho trong mock chỉ được tính bằng JavaScript để demo luồng. Backend thật phải lấy giá/tồn kho từ DB, tính lại total và gán `user_id` từ session; tuyệt đối không tin `price`, `total`, `role`, `seller_id` hoặc `user_id` do client gửi.
- Không có thanh toán thật, email, khôi phục mật khẩu hoặc bảo vệ CSRF cho backend vì backend chưa được tích hợp.
- Khi người bán thêm sản phẩm, giao diện chỉ cho chọn tệp PNG từ máy. Frontend kiểm tra phần mở rộng, MIME, chữ ký PNG, khả năng giải mã và vẽ lại ảnh trước khi lưu. File nguồn tối đa 8 MB; ảnh sau xử lý tối đa 1 MB để phù hợp giới hạn lưu trữ demo trong localStorage.
- Đây chỉ là kiểm tra phía trình duyệt, có thể bị bỏ qua. Backend bắt buộc phải tự kiểm tra byte file, giới hạn dung lượng/kích thước, giải mã và re-encode PNG bằng thư viện tin cậy; không tin MIME hay tên file từ client. Khi dùng thật, lưu ảnh trong storage riêng thay vì nhúng Data URL vào localStorage.

Để xóa dữ liệu demo và quay lại ban đầu, mở DevTools → Application/Storage → Local Storage → xóa key `chomay_market_demo_v1`, sau đó tải lại trang.

## 6. Cấu trúc thư mục

```text
src/
  components/       Layout, product card, trạng thái dùng chung
  context/          State demo và các thao tác frontend
  data/             Tài khoản/sản phẩm demo ban đầu
  pages/            Trang chủ, tài khoản, giỏ hàng, seller, admin
  services/http.js  HTTP client chờ tích hợp backend
  styles.css        Giao diện responsive
```

## 7. Tích hợp backend

- Copy `.env.example` thành `.env` và chỉnh `VITE_API_BASE_URL` theo địa chỉ backend.
- `src/services/http.js` gửi request với `credentials: 'include'` để dùng cookie session `HttpOnly`; không lưu session ID/token trong `localStorage`.
- Thay các thao tác mock trong `StoreContext.jsx` bằng lời gọi `apiRequest(...)` theo endpoint trong `docs/API_CONTRACT.md`.
- Khi chạy LAN, `localhost` trong URL API trỏ về chính máy người đang mở trình duyệt. Vì vậy máy client phải gọi IP/hostname LAN của máy backend, không gọi `127.0.0.1` trừ khi backend chạy trên cùng máy client.

## 8. Trạng thái triển khai

- [x] Frontend responsive và điều hướng các vai trò demo.
- [x] Luồng mua hàng giả lập và quản lý cửa hàng giả lập.
- [x] Hợp đồng API dự kiến cho backend.
- [ ] Backend đăng ký/đăng nhập/session/logout thật.
- [ ] DB, password hashing, authorization và kiểm tra quyền sở hữu đơn.
- [ ] Kiểm tra giá/tồn kho và tạo đơn ở server.
- [ ] CSRF, cookie, logging, xử lý lỗi và kiểm thử bảo mật.

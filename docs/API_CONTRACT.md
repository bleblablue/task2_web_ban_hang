# API contract đề xuất cho backend

Đây là hợp đồng tích hợp dự kiến, không phải endpoint đã tồn tại. Frontend hiện vẫn chạy mock/localStorage.

## Quy ước chung

- Prefix đề xuất: `/api/v1`.
- JSON request/response; lỗi có dạng `{ "message": "...", "code": "..." }`.
- Dùng session cookie do server cấp, ưu tiên `HttpOnly; Secure (khi HTTPS); SameSite=Lax` và thời hạn phù hợp.
- Với cookie-auth, backend cần CSRF protection cho request thay đổi trạng thái (`POST`, `PATCH`, `PUT`, `DELETE`).
- Backend lấy `user_id` và role từ session/DB; không lấy từ body/query của client.
- Các endpoint admin yêu cầu role `admin` ở server. Đăng ký công khai chỉ được tạo `user`.

## Auth và hồ sơ

| Method | Path | Ai được gọi | Mục đích |
|---|---|---|---|
| POST | `/auth/register` | Khách | Tạo user mặc định; validate và hash mật khẩu tại server |
| POST | `/auth/login` | Khách | Kiểm tra thông tin, tạo session và Set-Cookie |
| POST | `/auth/logout` | Đã đăng nhập | Vô hiệu hóa session phía server, xóa cookie |
| GET | `/auth/me` | Đã đăng nhập | Lấy thông tin user hiện tại từ session |
| PATCH | `/users/me` | User | Cập nhật profile, bỏ qua/reject `role`, `isSeller`, `user_id` client gửi |
| POST | `/shops/activate` | User | Tạo shop và bật quyền seller cho user hiện tại |

## Sản phẩm và tìm kiếm

| Method | Path | Ai được gọi | Mục đích |
|---|---|---|---|
| GET | `/products?q=&category=&sort=&page=` | Công khai | Danh sách sản phẩm active |
| GET | `/products/{product_id}` | Công khai | Chi tiết sản phẩm active |
| POST | `/seller/products` | Seller | Tạo sản phẩm bằng `multipart/form-data` (`name`, `category`, `price`, `stock`, `description`, `image`); server gán `seller_id` từ session |
| PATCH | `/seller/products/{product_id}` | Seller sở hữu | Sửa sản phẩm sau khi kiểm tra quyền sở hữu; nếu thay ảnh thì nhận `multipart/form-data` tương tự |
| PATCH | `/seller/products/{product_id}/visibility` | Seller sở hữu | Ẩn/hiện sản phẩm |
| DELETE | `/seller/products/{product_id}` | Seller sở hữu | Xóa mềm/ẩn sản phẩm |

## Giỏ hàng và đơn hàng

| Method | Path | Ai được gọi | Mục đích |
|---|---|---|---|
| GET | `/cart` | User | Lấy giỏ hàng của user hiện tại |
| POST | `/cart/items` | User | Thêm sản phẩm và số lượng; kiểm tra tồn kho |
| PATCH | `/cart/items/{product_id}` | User | Đổi số lượng |
| DELETE | `/cart/items/{product_id}` | User | Xóa item khỏi giỏ |
| POST | `/orders` | User | Tạo đơn; request chỉ nên gửi `items: [{product_id, quantity}]` và thông tin nhận hàng |
| GET | `/orders/me` | User | Chỉ trả đơn thuộc user hiện tại |
| GET | `/seller/orders` | Seller | Chỉ trả đơn có item thuộc shop của seller hiện tại |
| PATCH | `/seller/orders/{order_id}/status` | Seller liên quan | Cập nhật trạng thái sau kiểm tra seller có liên quan tới đơn |
| GET | `/admin/orders` | Admin | Xem toàn bộ đơn |

**Quan trọng khi tạo đơn:** server truy vấn giá hiện tại và tồn kho từ DB, tính `subtotal/total` bằng số liệu DB trong transaction, trừ kho có kiểm soát và gán `user_id` từ session. Không chấp nhận `unit_price`, `total`, `seller_id`, `user_id` do browser gửi.

## Quản trị thành viên

| Method | Path | Ai được gọi | Mục đích |
|---|---|---|---|
| GET | `/admin/users` | Admin | Danh sách thành viên |
| POST | `/admin/users` | Admin | Tạo user thường, không tạo admin qua API này |
| DELETE | `/admin/users/{user_id}` | Admin | Khóa/xóa mềm thành viên; bảo vệ tài khoản admin duy nhất |
| GET | `/admin/products` | Admin | Xem sản phẩm toàn hệ thống |

## Mã trạng thái tham khảo

- `200`: thành công.
- `201`: tạo tài nguyên thành công.
- `204`: logout/xóa thành công không cần response body.
- `400` hoặc `422`: dữ liệu đầu vào không hợp lệ.
- `401`: chưa xác thực hoặc session không hợp lệ.
- `403`: đã xác thực nhưng không đủ quyền.
- `404`: tài nguyên không tồn tại hoặc không thuộc phạm vi người dùng được xem (cân nhắc tránh tiết lộ sự tồn tại của đơn).
- `409`: xung đột, ví dụ tồn kho thay đổi hoặc email đã tồn tại.
- `500`: lỗi server; không trả stack trace/secret cho client.

## Upload ảnh sản phẩm (yêu cầu bảo mật)

- Frontend chỉ hiển thị bộ chọn tệp PNG; có kiểm tra MIME, phần mở rộng, 8 byte chữ ký PNG, giải mã và vẽ lại ảnh trước khi lưu demo. Đây không phải ranh giới bảo mật vì request có thể được gửi trực tiếp, bỏ qua giao diện.
- Backend phải kiểm tra lại nội dung thực tế, không tin `Content-Type`, tên file hoặc phần mở rộng; giới hạn kích thước file và kích thước pixel; giải mã rồi re-encode PNG bằng thư viện được cập nhật. Từ chối file hỏng/không phải PNG.
- Sinh tên lưu trữ ngẫu nhiên ở server, không dùng trực tiếp tên file người dùng; lưu ngoài thư mục thực thi/static có quyền chạy, hoặc dùng object storage. Chỉ lưu metadata/đường dẫn ảnh trong DB. Cân nhắc quét nội dung và đặt quota theo tài khoản.
- Không dùng `accept="image/png"` như biện pháp chống mã độc duy nhất. Ảnh PNG vẫn có thể chứa dữ liệu không mong muốn; server-side validation/re-encoding là bắt buộc.

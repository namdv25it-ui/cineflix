# Phân tích nghiệp vụ CineFlix Pro

## 1. Tác nhân
| Tác nhân | Mô tả |
|---|---|
| Khách | Chưa đăng nhập: xem, tìm kiếm, xem phim |
| Thành viên | Khách + đánh giá, bình luận, yêu thích |
| Thành viên VIP | Thành viên + xem phim VIP (sau khi mua gói) |
| Quản trị (admin) | Thành viên + quản lý phim, người dùng, đơn hàng, đánh giá, xem thống kê; xem được phim VIP |

## 2. Danh sách Use Case
| Mã | Use case | Tác nhân | Route / API |
|---|---|---|---|
| UC01 | Xem trang chủ (banner, thịnh hành, mới cập nhật) | Khách | `GET /` |
| UC02 | Lọc phim theo thể loại (AJAX) | Khách | `GET /movies?partial=1&category=` |
| UC03 | Tìm kiếm phim / diễn viên, gợi ý realtime | Khách | `GET /movies?q=`, `GET /api/suggest` |
| UC04 | Duyệt danh mục: lọc loại, thể loại, sắp xếp, phân trang | Khách | `GET /movies` |
| UC05 | Xem chi tiết phim (diễn viên, tập, đánh giá) | Khách | `GET /movies/:id` |
| UC06 | Xem phim (phát video, tua, tốc độ, toàn màn hình) | Khách | `GET /watch/:id`, `POST /api/movies/:id/view` |
| UC07 | Đăng ký tài khoản | Khách | `POST /api/auth/register` |
| UC08 | Đăng nhập / đăng xuất | Khách, Thành viên | `POST /api/auth/login`, `/logout` |
| UC09 | Đánh giá & bình luận (1 đánh giá/phim, gửi lại = cập nhật) | Thành viên | `POST /api/reviews` |
| UC10 | Thêm / bỏ yêu thích | Thành viên | `POST /api/favorites/toggle` |
| UC11 | Xem danh sách yêu thích | Thành viên | `GET /favorites` |
| UC12 | Thêm phim + diễn viên | Admin | `POST /api/admin/movies` |
| UC13 | Sửa phim | Admin | `PUT /api/admin/movies/:id` |
| UC14 | Xóa phim | Admin | `DELETE /api/admin/movies/:id` |
| UC15 | Xem bảng giá gói VIP | Khách, Thành viên | `GET /pricing` |
| UC16 | Áp mã giảm giá (AJAX) | Thành viên | `POST /api/coupons/check` |
| UC17 | Tạo đơn mua gói VIP (chọn MoMo / chuyển khoản / thẻ) | Thành viên | `GET /checkout/:planId`, `POST /api/orders` |
| UC18 | Thanh toán (cổng mô phỏng) / hủy đơn | Thành viên | `POST /api/orders/:code/pay`, `/cancel` |
| UC19 | Xem phim VIP (kiểm tra hạn VIP ở server) | Thành viên VIP, Admin | `GET /watch/:id` |
| UC20 | Lưu & xem tiếp vị trí đang xem | Thành viên | `POST /api/history`, `GET /watch/:id` |
| UC21 | Xem tài khoản: lịch sử đơn, xem tiếp, đổi tên, đổi mật khẩu | Thành viên | `GET /account`, `PUT /api/account`, `POST /api/account/password` |
| UC22 | Xem phim liên quan ở trang chi tiết | Khách | `GET /movies/:id` |
| UC23 | Dashboard: doanh thu, VIP, top phim, biểu đồ | Admin | `GET /admin` |
| UC24 | Quản lý người dùng: tìm, đổi quyền, xóa | Admin | `GET /admin/users`, `PATCH/DELETE /api/admin/users/:id` |
| UC25 | Quản lý đơn hàng: xác nhận / hủy | Admin | `GET /admin/orders`, `POST /api/admin/orders/:id/status` |
| UC26 | Kiểm duyệt (xóa) đánh giá | Admin | `GET /admin/reviews`, `DELETE /api/admin/reviews/:id` |
| UC15 | Xem bảng giá gói VIP | Khách, Thành viên | `GET /pricing` |
| UC16 | Áp mã giảm giá (AJAX) | Thành viên | `POST /api/coupons/check` |
| UC17 | Tạo đơn mua gói VIP (chọn MoMo / chuyển khoản / thẻ) | Thành viên | `GET /checkout/:planId`, `POST /api/orders` |
| UC18 | Thanh toán (cổng mô phỏng) / hủy đơn | Thành viên | `POST /api/orders/:code/pay`, `/cancel` |
| UC19 | Xem phim VIP (kiểm tra hạn VIP ở server) | Thành viên VIP, Admin | `GET /watch/:id` |
| UC20 | Lưu & xem tiếp vị trí đang xem | Thành viên | `POST /api/history`, `GET /watch/:id` |
| UC21 | Xem tài khoản: lịch sử đơn, xem tiếp, đổi tên, đổi mật khẩu | Thành viên | `GET /account`, `PUT /api/account`, `POST /api/account/password` |
| UC22 | Xem phim liên quan ở trang chi tiết | Khách | `GET /movies/:id` |
| UC23 | Dashboard: doanh thu, VIP, top phim, biểu đồ | Admin | `GET /admin` |
| UC24 | Quản lý người dùng: tìm, đổi quyền, xóa | Admin | `GET /admin/users`, `PATCH/DELETE /api/admin/users/:id` |
| UC25 | Quản lý đơn hàng: xác nhận / hủy | Admin | `GET /admin/orders`, `POST /api/admin/orders/:id/status` |
| UC26 | Kiểm duyệt (xóa) đánh giá | Admin | `GET /admin/reviews`, `DELETE /api/admin/reviews/:id` |

## 3. Ràng buộc nghiệp vụ & Validate (client bằng jQuery + server bằng `middlewares/validate.js`)
| Chức năng | Ràng buộc |
|---|---|
| Đăng ký | Họ tên 2–100 ký tự; email đúng định dạng, ≤190, **không trùng**; mật khẩu 8–72 ký tự; nhập lại mật khẩu khớp (client) |
| Đăng nhập | Email hợp lệ, mật khẩu bắt buộc; **sai quá 10 lần/15 phút/IP bị khóa tạm** |
| Đánh giá | Phải đăng nhập; điểm 1–5; nội dung bắt buộc, ≤1000 ký tự; mỗi người 1 đánh giá/phim |
| Yêu thích | Phải đăng nhập; phim phải tồn tại |
| Lượt xem | Mỗi phim chỉ tính 1 lần / phiên |
| Phim (admin) | Tên, mô tả bắt buộc; thể loại ∈ {Action, Sci-Fi, Drama, Animation, Horror}; loại ∈ {movie, series, anime}; năm 1900–2100; điểm 0–5; số tập 1–500; poster/backdrop bắt buộc là URL http/https; video là URL hoặc `/video/tên-file`; diễn viên không tên thì bỏ qua |
| Mã giảm giá | Chỉ chữ/số/`-`/`_` ≤ 30 ký tự; phải tồn tại, còn hạn, còn lượt, đang bật; giảm theo %, **số tiền luôn tính lại ở server** |
| Đơn hàng | Phương thức ∈ {momo, bank, card}; gói phải đang bán; chỉ chủ đơn mới thanh toán/hủy; chỉ đơn `pending` mới thanh toán/hủy được (chống thanh toán 2 lần) |
| Thời hạn VIP | Mua thêm khi còn hạn → cộng nối tiếp vào ngày hết hạn; tính trong transaction (khóa dòng `FOR UPDATE`) |
| Phim VIP | Server không nhúng nguồn video nếu người xem không phải VIP/admin |
| Lịch sử xem | Phải đăng nhập; tập 1–500; vị trí 0–86399 giây |
| Đổi mật khẩu | Phải nhập đúng mật khẩu cũ; mật khẩu mới 8–72 ký tự, khác mật khẩu cũ; nhập lại khớp (client) |
| Quản lý user | Admin không tự đổi quyền / tự xóa chính mình |
| Mã giảm giá | Chỉ chữ/số/`-`/`_` ≤ 30 ký tự; phải tồn tại, còn hạn, còn lượt, đang bật; giảm theo %, **số tiền luôn tính lại ở server** |
| Đơn hàng | Phương thức ∈ {momo, bank, card}; gói phải đang bán; chỉ chủ đơn mới thanh toán/hủy; chỉ đơn `pending` mới thanh toán/hủy được (chống thanh toán 2 lần) |
| Thời hạn VIP | Mua thêm khi còn hạn → cộng nối tiếp vào ngày hết hạn; tính trong transaction (khóa dòng `FOR UPDATE`) |
| Phim VIP | Server không nhúng nguồn video nếu người xem không phải VIP/admin |
| Lịch sử xem | Phải đăng nhập; tập 1–500; vị trí 0–86399 giây |
| Đổi mật khẩu | Phải nhập đúng mật khẩu cũ; mật khẩu mới 8–72 ký tự, khác mật khẩu cũ; nhập lại khớp (client) |
| Quản lý user | Admin không tự đổi quyền / tự xóa chính mình |
| Phân quyền | `/admin` và `/api/admin/*` chỉ role `admin` (401 chưa đăng nhập, 403 không đủ quyền) |

## 4. Đối chiếu thang điểm
| Tiêu chí | Đáp ứng |
|---|---|
| HTML5, CSS, JS (1đ) | EJS/HTML5 ngữ nghĩa, `public/css/style.css`, JS module theo trang |
| Bố cục, CSS, AJAX, jQuery (1đ) | Tailwind + CSS riêng; jQuery `$.ajax` cho lọc, tìm kiếm, đánh giá, yêu thích, đăng nhập, CRUD admin |
| UC nghiệp vụ (0.5đ) | Mục 2 (14 use case) |
| Validate ràng buộc (0.5đ) | Mục 3, validate 2 lớp |
| CSDL (1đ) | `schema.sql` giữ nguyên 6 bảng gốc; thêm 5 bảng bổ sung trong `database/pro_addon.sql`: plans, coupons, orders, movie_vip, watch_history (khóa ngoại, index, CHECK, ENUM) |
| Kết nối & xử lý dữ liệu (1đ) | `config/db.js` (mysql2 pool), Model dùng prepared statement; transaction khi lưu phim và khi thanh toán đơn VIP; tự khởi tạo bảng bổ sung (`config/migrate.js`) |
| Responsive (1đ) | Grid 2→5 cột, menu mobile, bảng admin cuộn ngang, trình phát thích ứng (breakpoint sm/md/lg + `@media`) |
| Framework (1đ) | Node.js + Express |
| Website hoàn chỉnh (1đ) | Đủ trang khách / thành viên / admin / thương mại (bảng giá, thanh toán, đơn hàng, tài khoản, dashboard), xử lý lỗi 404/403/500 |
| Mô hình MVC (1đ) | `models/` – `views/` – `controllers/` + `routes/` tách biệt |

## 5. Mức độ "thương mại điện tử" (hướng tới mức A)
Sản phẩm kinh doanh là **gói VIP** (hàng hóa số): danh mục sản phẩm (`plans`) → giỏ/chọn gói → áp mã giảm giá (`coupons`) → tạo đơn (`orders`, trạng thái `pending/paid/cancelled`) → thanh toán → kích hoạt quyền lợi (phim VIP) → lịch sử đơn → quản trị đơn + doanh thu. Cổng thanh toán là **mô phỏng** (không giao dịch tiền thật); muốn dùng thật cần thay bước `POST /api/orders/:code/pay` bằng callback/IPN của VNPay/MoMo.

## 5. Mức độ "thương mại điện tử" (hướng tới mức A)
Sản phẩm kinh doanh là **gói VIP** (hàng hóa số): danh mục sản phẩm (`plans`) → chọn gói → áp mã giảm giá (`coupons`) → tạo đơn (`orders`, trạng thái `pending/paid/cancelled`) → thanh toán → kích hoạt quyền lợi (phim VIP) → lịch sử đơn → quản trị đơn + doanh thu. Cổng thanh toán là **mô phỏng** (không giao dịch tiền thật); muốn dùng thật cần thay bước `POST /api/orders/:code/pay` bằng callback/IPN của VNPay/MoMo.

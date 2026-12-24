# CineFlix Pro v3 — Node.js + Express + EJS + MySQL (mô hình MVC)

Website xem phim thương mại: kho phim, gói **VIP**, thanh toán, lịch sử xem, dashboard quản trị.
**Database cũ giữ nguyên 100%** (`schema.sql` không đổi 1 ký tự, tài khoản cũ vẫn đăng nhập được). Các tính năng mới dùng **bảng bổ sung** trong `database/pro_addon.sql`, app tự tạo khi khởi động.

## Cài đặt & chạy
```bash
mysql -u root -p < schema.sql      # chỉ cần nếu chưa có database cineflix
cp .env.example .env               # sửa DB_USER / DB_PASS cho đúng máy bạn
npm install
npm start                          # mở http://localhost:3000
```
Lần chạy đầu app tự tạo 5 bảng mới (plans, coupons, orders, movie_vip, watch_history) + dữ liệu mẫu: 3 gói VIP, mã `WELCOME10` (-10%), `CINE20` (-20%), phim #1 và #5 là phim VIP. (Muốn tạo tay: `mysql -u root -p cineflix < database/pro_addon.sql`.)

Tạo admin: đăng ký 1 tài khoản trên web rồi chạy
`UPDATE cineflix.users SET role='admin' WHERE email='email-cua-ban';` → menu hiện mục **Quản trị**.

**Video local:** chép thư mục `video/` vào `public/video/`. Muốn phim dùng file này, vào Quản trị → Phim → Sửa → ô Video nhập `/video/ten-file.mp4`.

## Cấu trúc MVC
```
app.js                 khởi động Express, middleware, gắn route
config/db.js           kết nối MySQL (pool)        config/migrate.js  tạo bảng bổ sung lần đầu
database/pro_addon.sql bảng bổ sung (không sửa schema.sql)
models/                M - Movie, User, Review, Favorite, Plan, Coupon, Order, History, Stats
views/                 V - EJS: home, catalog, detail, watch, pricing, checkout, order, account, admin/, partials/
controllers/           C - page, api, auth, shop (thương mại), account, admin
routes/                web.js (trang), api.js (JSON/AJAX)
middlewares/           auth (phân quyền + VIP), csrf, validate (kiểm tra dữ liệu server)
public/css, public/js  CSS + jQuery (AJAX, validate client) + Chart.js (dashboard)
docs/USECASE.md        26 use case, ràng buộc, bảng đối chiếu thang điểm
```

## Chức năng
- **Khách:** trang chủ (banner tự chuyển), lọc thể loại AJAX, tìm kiếm + gợi ý realtime, danh mục có sắp xếp/phân trang, chi tiết phim (+ phim liên quan), xem phim, bảng giá VIP.
- **Thành viên:** đăng ký/đăng nhập, đánh giá & bình luận, yêu thích, **mua gói VIP** (chọn gói → mã giảm giá → tạo đơn → thanh toán), **xem tiếp** phim đang xem dở, trang **Tài khoản** (đơn hàng, đổi tên, đổi mật khẩu).
- **VIP:** xem phim VIP; mua thêm khi còn hạn thì cộng nối tiếp.
- **Admin:** dashboard (doanh thu 6 tháng, VIP đang hoạt động, top phim, biểu đồ), CRUD phim + diễn viên + cờ VIP, quản lý người dùng (đổi quyền/xóa), xác nhận/hủy đơn, kiểm duyệt đánh giá.

## Bảo mật
Prepared statement · bcrypt (đọc được hash `$2y$` của PHP cũ) · cookie `HttpOnly` + `SameSite` · CSRF token cho mọi request ghi · giới hạn đăng nhập sai 10 lần/15 phút/IP · EJS tự escape chống XSS · giá & giảm giá tính ở server · phim VIP không lộ link video khi chưa là VIP · transaction khi thanh toán · chỉ chủ đơn mới thanh toán/hủy.

## Lưu ý trung thực
- Cổng thanh toán là **mô phỏng** (đồ án), không trừ tiền thật.
- Phim VIP chỉ bị khóa ở trang xem; file trong `public/video/` vẫn truy cập trực tiếp được nếu biết đường dẫn. Muốn khóa tuyệt đối cần phục vụ video qua route có kiểm tra quyền.

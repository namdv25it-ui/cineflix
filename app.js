// Điểm khởi động ứng dụng: Express + EJS + cookie-session + MySQL (mô hình MVC).
require('dotenv').config();
require('express-async-errors'); // bắt lỗi async trong Express 4
const path = require('path');
const express = require('express');
const cookieSession = require('cookie-session');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin' });
  next();
});
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' })); // /video/* hỗ trợ tua (Range)
app.use(express.json({ limit: '200kb' }));
app.use(cookieSession({
  name: 'cf_sid', keys: [process.env.SESSION_SECRET || 'cineflix-dev-secret'],
  maxAge: 7 * 24 * 3600 * 1000, httpOnly: true, sameSite: 'lax',
}));

app.use((req, res, next) => { res.locals.money = (n) => Number(n).toLocaleString('vi-VN') + 'đ'; next(); });
app.use(require('./middlewares/csrf'));
app.use(require('./middlewares/auth').loadUser);

app.use('/api', require('./routes/api'));
app.use('/', require('./routes/web'));

app.use((req, res) => {
  if (req.originalUrl.startsWith('/api/')) return res.status(404).json({ error: 'Endpoint không tồn tại' });
  res.status(404).render('error', { code: 404, message: 'Trang bạn tìm không tồn tại.', title: '404 - CineFlix Pro', page: '' });
});

app.use((err, req, res, next) => {
  console.error('[cineflix]', err);
  const msg = err.type === 'entity.parse.failed' ? 'Dữ liệu JSON không hợp lệ' : 'Lỗi máy chủ, vui lòng thử lại sau.';
  const code = err.type === 'entity.parse.failed' ? 400 : 500;
  if (req.originalUrl.startsWith('/api/')) return res.status(code).json({ error: msg });
  res.status(code).render('error', { code, message: msg, title: 'Lỗi - CineFlix Pro', page: '' });
});

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  // Tạo bảng bổ sung (VIP, đơn hàng, lịch sử xem) nếu chưa có rồi mới nhận request
  require('./config/migrate').run()
    .then(() => app.listen(PORT, () => console.log(`CineFlix Pro chạy tại http://localhost:${PORT}`)))
    .catch((e) => { console.error('Không kết nối/khởi tạo được CSDL:', e.message); process.exit(1); });
}
module.exports = app;

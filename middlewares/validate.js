// Validate dữ liệu phía server (song song với validate phía client bằng jQuery).
const { CATEGORIES, TYPES } = require('../models/Movie');
const { METHODS } = require('../models/Order');

const str = (v) => String(v ?? '').trim();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanUrl(v, required, label, errors, key, allowLocal = false) {
  v = str(v);
  if (!v) { if (required) errors[key] = `Thiếu ${label}`; return null; }
  const okLocal = allowLocal && /^\/video\/[\w.\-]+$/.test(v);
  const okHttp = /^https?:\/\/[^\s'"()<>\\]+$/i.test(v) && v.length <= 1000;
  if (!okLocal && !okHttp) errors[key] = `${label} không hợp lệ (chỉ nhận http/https${allowLocal ? ' hoặc /video/tên-file' : ''})`;
  return v;
}

exports.register = (b) => {
  const e = {}, name = str(b.name), email = str(b.email).toLowerCase(), password = String(b.password ?? '');
  if (name.length < 2 || name.length > 100) e.name = 'Họ tên phải từ 2 đến 100 ký tự';
  if (!EMAIL.test(email) || email.length > 190) e.email = 'Email không hợp lệ';
  if (password.length < 8 || password.length > 72) e.password = 'Mật khẩu phải từ 8 đến 72 ký tự';
  return { errors: e, data: { name, email, password } };
};

exports.login = (b) => {
  const e = {}, email = str(b.email).toLowerCase(), password = String(b.password ?? '');
  if (!EMAIL.test(email)) e.email = 'Email không hợp lệ';
  if (!password) e.password = 'Vui lòng nhập mật khẩu';
  return { errors: e, data: { email, password } };
};

exports.review = (b) => {
  const e = {}, movieId = +b.movieId, rating = +b.rating, comment = str(b.comment);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) e.rating = 'Điểm đánh giá phải từ 1 đến 5';
  if (!comment) e.comment = 'Vui lòng nhập nội dung bình luận';
  else if (comment.length > 1000) e.comment = 'Bình luận tối đa 1000 ký tự';
  return { errors: e, data: { movieId, rating, comment } };
};

exports.movie = (b) => {
  const e = {};
  const title = str(b.title);
  if (!title) e.title = 'Thiếu tên phim';
  const type = str(b.type || 'movie'), category = str(b.category);
  if (!TYPES.includes(type)) e.type = 'Loại phim không hợp lệ';
  if (!CATEGORIES.includes(category)) e.category = 'Thể loại không hợp lệ';
  const year = parseInt(b.year, 10);
  if (!(year >= 1900 && year <= 2100)) e.year = 'Năm phải từ 1900 đến 2100';
  const rating = Math.round(Math.max(0, Math.min(5, parseFloat(b.rating) || 0)) * 10) / 10;
  const episodes = Math.max(1, Math.min(500, parseInt(b.episodes, 10) || 1));

  const cast = [];
  (Array.isArray(b.cast) ? b.cast : []).forEach((c, i) => {
    const name = str(c && c.name);
    if (!name) return;
    cast.push({ name: name.slice(0, 100), role: str(c.role).slice(0, 100), img: cleanUrl(c.img, false, 'Ảnh diễn viên', e, `cast${i}`) });
  });

  const data = {
    title: title.slice(0, 190), englishTitle: str(b.englishTitle).slice(0, 190), category, type, year, rating,
    duration: str(b.duration).slice(0, 50), badge: str(b.badge).slice(0, 50),
    poster: cleanUrl(b.poster, true, 'Poster', e, 'poster'),
    backdrop: cleanUrl(b.backdrop, true, 'Backdrop', e, 'backdrop'),
    description: str(b.description), episodes,
    videoUrl: cleanUrl(b.videoUrl, false, 'Video URL', e, 'videoUrl', true),
    trailerUrl: cleanUrl(b.trailerUrl, false, 'Trailer URL', e, 'trailerUrl'),
    isFeatured: !!b.isFeatured, isVip: !!b.isVip, cast,
  };
  if (!data.description) e.description = 'Thiếu mô tả phim';
  return { errors: e, data };
};

exports.profile = (b) => {
  const e = {}, name = str(b.name);
  if (name.length < 2 || name.length > 100) e.name = 'Họ tên phải từ 2 đến 100 ký tự';
  return { errors: e, data: { name } };
};

exports.password = (b) => {
  const e = {}, current = String(b.current ?? ''), password = String(b.password ?? '');
  if (!current) e.current = 'Vui lòng nhập mật khẩu hiện tại';
  if (password.length < 8 || password.length > 72) e.password = 'Mật khẩu mới phải từ 8 đến 72 ký tự';
  else if (password === current) e.password = 'Mật khẩu mới phải khác mật khẩu hiện tại';
  return { errors: e, data: { current, password } };
};

exports.checkout = (b) => {
  const e = {}, planId = +b.planId, method = str(b.method), coupon = str(b.coupon).toUpperCase();
  if (!Number.isInteger(planId) || planId < 1) e.planId = 'Gói VIP không hợp lệ';
  if (!METHODS.includes(method)) e.method = 'Vui lòng chọn phương thức thanh toán';
  if (coupon && !/^[A-Z0-9_-]{1,30}$/.test(coupon)) e.coupon = 'Mã giảm giá không hợp lệ';
  return { errors: e, data: { planId, method, coupon } };
};

exports.coupon = (b) => {
  const e = {}, planId = +b.planId, code = str(b.code).toUpperCase();
  if (!Number.isInteger(planId) || planId < 1) e.planId = 'Gói VIP không hợp lệ';
  if (!/^[A-Z0-9_-]{1,30}$/.test(code)) e.code = 'Mã giảm giá không hợp lệ';
  return { errors: e, data: { planId, code } };
};

exports.history = (b) => {
  const e = {}, movieId = +b.movieId, episode = +b.episode || 1;
  const position = Math.floor(+b.position), duration = Math.floor(+b.duration) || 0;
  if (!Number.isInteger(movieId) || movieId < 1) e.movieId = 'Phim không hợp lệ';
  if (!(episode >= 1 && episode <= 500)) e.episode = 'Tập phim không hợp lệ';
  if (!(position >= 0 && position < 86400)) e.position = 'Vị trí xem không hợp lệ';
  return { errors: e, data: { movieId, episode, position, duration: Math.max(0, Math.min(86400, duration)) } };
};

exports.role = (b) => {
  const e = {}, role = str(b.role);
  if (!['user', 'admin'].includes(role)) e.role = 'Quyền không hợp lệ';
  return { errors: e, data: { role } };
};

exports.orderStatus = (b) => {
  const e = {}, status = str(b.status);
  if (!['paid', 'cancelled'].includes(status)) e.status = 'Trạng thái không hợp lệ';
  return { errors: e, data: { status } };
};

// Dùng trong controller: trả 422 kèm lỗi theo từng ô nhập
exports.run = (fn) => (req, res, next) => {
  const { errors, data } = fn(req.body || {});
  if (Object.keys(errors).length) return res.status(422).json({ error: Object.values(errors)[0], errors });
  req.valid = data;
  next();
};

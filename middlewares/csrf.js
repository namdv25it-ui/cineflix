// Chống CSRF: mỗi phiên có 1 token; request ghi dữ liệu phải gửi kèm header X-CSRF-Token (jQuery tự gắn).
const crypto = require('crypto');

module.exports = (req, res, next) => {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString('hex');
  res.locals.csrfToken = req.session.csrf;
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const sent = Buffer.from(String(req.get('x-csrf-token') || ''));
  const real = Buffer.from(req.session.csrf);
  if (sent.length !== real.length || !crypto.timingSafeEqual(sent, real)) {
    return res.status(403).json({ error: 'Phiên làm việc hết hạn, vui lòng tải lại trang.' });
  }
  next();
};

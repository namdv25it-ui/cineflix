// Nạp người dùng từ session + phân quyền.
const User = require('../models/User');

exports.loadUser = async (req, res, next) => {
  res.locals.user = null;
  if (req.session.uid) {
    const u = await User.findById(req.session.uid);
    if (u) {
      u.vipUntil = await User.vipUntil(u.id);          // hạn VIP (null nếu chưa mua / hết hạn)
      u.isVip = u.role === 'admin' || !!u.vipUntil;    // admin xem được mọi phim VIP
      req.user = u; res.locals.user = u;
    } else req.session = null;
  }
  next();
};

const isApi = (req) => req.originalUrl.startsWith('/api/') || req.xhr;

exports.requireLogin = (req, res, next) => {
  if (req.user) return next();
  if (isApi(req)) return res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục' });
  res.redirect('/?login=1');
};

exports.requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  if (isApi(req)) return res.status(req.user ? 403 : 401).json({ error: req.user ? 'Bạn không có quyền thực hiện thao tác này' : 'Vui lòng đăng nhập để tiếp tục' });
  res.status(403).render('error', { code: 403, message: 'Bạn không có quyền truy cập trang này.' });
};

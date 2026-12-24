// Controller tài khoản: hồ sơ, đổi mật khẩu, lịch sử xem, đơn hàng đã mua.
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Order = require('../models/Order');
const History = require('../models/History');

exports.index = async (req, res) => {
  const [orders, history] = await Promise.all([Order.forUser(req.user.id), History.recent(req.user.id, 12)]);
  res.render('account', { title: 'Tài khoản - CineFlix Pro', page: 'account', orders, history });
};

exports.updateProfile = async (req, res) => {
  await User.updateName(req.user.id, req.valid.name);
  res.json({ ok: true, name: req.valid.name });
};

exports.changePassword = async (req, res) => {
  const row = await User.findByEmail(req.user.email);
  if (!(await bcrypt.compare(req.valid.current, row.password_hash))) {
    return res.status(422).json({ error: 'Mật khẩu hiện tại không đúng', errors: { current: 'Mật khẩu hiện tại không đúng' } });
  }
  await User.updateHash(req.user.id, await bcrypt.hash(req.valid.password, 10));
  res.json({ ok: true });
};

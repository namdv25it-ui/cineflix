const bcrypt = require('bcryptjs');
const User = require('../models/User');

exports.register = async (req, res) => {
  const { name, email, password } = req.valid;
  if (await User.findByEmail(email)) return res.status(409).json({ error: 'Email này đã được đăng ký', errors: { email: 'Email này đã được đăng ký' } });
  const id = await User.create(name, email, await bcrypt.hash(password, 10));
  req.session = { uid: id, csrf: req.session.csrf };
  res.status(201).json({ user: await User.findById(id) });
};

exports.login = async (req, res) => {
  const { email, password } = req.valid;
  const ip = req.ip || '';
  // Giới hạn thử sai: 10 lần / 15 phút / IP
  if ((await User.failedAttempts(ip)) >= 10) return res.status(429).json({ error: 'Bạn đã thử đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 15 phút.' });

  const row = await User.findByEmail(email);
  // bcryptjs đọc được cả hash $2y$ do PHP password_hash() tạo ra -> tài khoản cũ vẫn đăng nhập được
  const ok = await bcrypt.compare(password, row ? row.password_hash : '$2a$10$7EqJtq98hPqEX7fNZaFWoOa8pqVQ4ZtQ3x1m8m0Ck3pYQ0yq5y6Gy');
  if (!row || !ok) { await User.addFailed(ip); return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' }); }

  await User.clearFailed(ip);
  req.session = { uid: row.id, csrf: req.session.csrf };
  res.json({ user: await User.findById(row.id) });
};

exports.logout = (req, res) => { req.session = { csrf: req.session.csrf }; res.json({ ok: true }); };

// Controller quản trị (chỉ role = admin): dashboard, phim, người dùng, đơn hàng, đánh giá.
const Movie = require('../models/Movie');
const User = require('../models/User');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Stats = require('../models/Stats');

const render = (res, view, title, data = {}) => res.render('admin/' + view, { title: title + ' - CineFlix Pro', page: 'admin', Movie, ...data });

exports.dashboard = async (req, res) => {
  const [stats, revenue, byCategory, top, recent] = await Promise.all([
    Stats.overview(), Stats.revenueByMonth(), Stats.viewsByCategory(),
    Movie.search({ sort: 'popular', limit: 5 }), Order.adminList({ limit: 5 }),
  ]);
  render(res, 'dashboard', 'Tổng quan quản trị', { tab: 'dashboard', stats, revenue, byCategory, top: top.movies, recent });
};

exports.index = async (req, res) => {
  const r = await Movie.search({ sort: 'latest', limit: 100 });
  render(res, 'index', 'Quản trị phim', { tab: 'movies', movies: r.movies });
};

exports.form = async (req, res) => {
  let movie = null;
  if (req.params.id) {
    movie = await Movie.find(+req.params.id);
    if (!movie) return res.status(404).render('error', { code: 404, message: 'Không tìm thấy phim.' });
  }
  render(res, 'form', movie ? 'Sửa phim' : 'Thêm phim', { tab: 'movies', movie });
};

exports.users = async (req, res) => {
  const q = String(req.query.q || '').trim();
  render(res, 'users', 'Quản lý người dùng', { tab: 'users', q, users: await User.list(q) });
};

exports.orders = async (req, res) => {
  const status = ['pending', 'paid', 'cancelled'].includes(req.query.status) ? req.query.status : '';
  render(res, 'orders', 'Quản lý đơn hàng', { tab: 'orders', status, orders: await Order.adminList({ status }) });
};

exports.reviews = async (req, res) => {
  render(res, 'reviews', 'Kiểm duyệt đánh giá', { tab: 'reviews', reviews: await Review.latest(100) });
};

/* ---------- API ---------- */
exports.create = async (req, res) => res.status(201).json({ id: await Movie.save(null, req.valid) });

exports.update = async (req, res) => {
  const id = +req.params.id;
  if (!(await Movie.exists(id))) return res.status(404).json({ error: 'Không tìm thấy phim' });
  res.json({ id: await Movie.save(id, req.valid) });
};

exports.remove = async (req, res) => {
  if (!(await Movie.remove(+req.params.id))) return res.status(404).json({ error: 'Không tìm thấy phim' });
  res.json({ ok: true });
};

exports.setRole = async (req, res) => {
  const id = +req.params.id;
  if (id === req.user.id) return res.status(409).json({ error: 'Không thể tự đổi quyền của chính mình' });
  if (!(await User.setRole(id, req.valid.role))) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
  res.json({ ok: true });
};

exports.removeUser = async (req, res) => {
  const id = +req.params.id;
  if (id === req.user.id) return res.status(409).json({ error: 'Không thể tự xóa tài khoản của chính mình' });
  if (!(await User.remove(id))) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
  res.json({ ok: true });
};

exports.setOrderStatus = async (req, res) => {
  const id = +req.params.id;
  if (!(await Order.byId(id))) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
  if (req.valid.status === 'paid') {
    const r = await Order.pay(id);
    if (r.error) return res.status(r.status || 400).json({ error: r.error });
  } else if (!(await Order.cancel(id))) return res.status(409).json({ error: 'Chỉ hủy được đơn đang chờ thanh toán' });
  res.json({ ok: true });
};

exports.removeReview = async (req, res) => {
  if (!(await Review.remove(+req.params.id))) return res.status(404).json({ error: 'Không tìm thấy đánh giá' });
  res.json({ ok: true });
};

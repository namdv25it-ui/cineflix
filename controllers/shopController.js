// Controller thương mại: bảng giá, thanh toán (mô phỏng cổng), đơn hàng, mã giảm giá.
const Plan = require('../models/Plan');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');

const notFound = (res) => res.status(404).render('error', { code: 404, message: 'Không tìm thấy trang này.' });

exports.pricing = async (req, res) => {
  res.render('pricing', { title: 'Gói VIP - CineFlix Pro', page: 'pricing', plans: await Plan.all() });
};

exports.checkout = async (req, res) => {
  const plan = await Plan.find(+req.params.planId);
  if (!plan) return notFound(res);
  res.render('checkout', { title: 'Thanh toán - CineFlix Pro', page: 'pricing', plan, methods: Order.METHODS });
};

// Chỉ chủ đơn hoặc admin được xem
async function loadOwned(req, res) {
  const order = await Order.byCode(String(req.params.code).toUpperCase());
  if (!order || (order.user_id !== req.user.id && req.user.role !== 'admin')) { notFound(res); return null; }
  return order;
}

exports.order = async (req, res) => {
  const order = await loadOwned(req, res);
  if (order) res.render('order', { title: 'Đơn hàng ' + order.code + ' - CineFlix Pro', page: 'account', order });
};

/* ---------- API (AJAX) ---------- */
exports.checkCoupon = async (req, res) => {
  const plan = await Plan.find(req.valid.planId);
  if (!plan) return res.status(404).json({ error: 'Không tìm thấy gói VIP' });
  const r = await Coupon.apply(req.valid.code, plan.price);
  if (!r.ok) return res.status(422).json({ error: r.error, errors: { coupon: r.error } });
  res.json({ percent: r.percent, discount: r.discount, total: plan.price - r.discount });
};

exports.createOrder = async (req, res) => {
  const plan = await Plan.find(req.valid.planId);
  if (!plan) return res.status(404).json({ error: 'Không tìm thấy gói VIP' });
  const r = await Order.create(req.user.id, plan, req.valid.method, req.valid.coupon);
  if (r.error) return res.status(422).json({ error: r.error, errors: { coupon: r.error } });
  res.status(201).json({ code: r.code });
};

exports.payOrder = async (req, res) => {
  const order = await loadOwnedApi(req, res); if (!order) return;
  const r = await Order.pay(order.id);
  if (r.error) return res.status(r.status || 400).json({ error: r.error });
  res.json({ ok: true });
};

exports.cancelOrder = async (req, res) => {
  const order = await loadOwnedApi(req, res); if (!order) return;
  if (!(await Order.cancel(order.id))) return res.status(409).json({ error: 'Chỉ hủy được đơn đang chờ thanh toán' });
  res.json({ ok: true });
};

async function loadOwnedApi(req, res) {
  const order = await Order.byCode(String(req.params.code).toUpperCase());
  // Thanh toán/hủy chỉ dành cho chủ đơn (admin dùng trang quản trị)
  if (!order || order.user_id !== req.user.id) { res.status(404).json({ error: 'Không tìm thấy đơn hàng' }); return null; }
  return order;
}

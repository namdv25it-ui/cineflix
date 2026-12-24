// Model Order: đơn mua gói VIP. Thanh toán + cộng thời hạn VIP chạy trong 1 transaction.
const crypto = require('crypto');
const db = require('../config/db');
const Coupon = require('./Coupon');

const METHODS = ['momo', 'bank', 'card'];
const SELECT = `SELECT o.id, o.code, o.user_id, o.plan_id, o.amount, o.discount, o.coupon_code, o.method, o.status,
                       p.name AS plan_name, p.months, u.name AS user_name, u.email AS user_email,
                       DATE_FORMAT(o.created_at, '%d/%m/%Y %H:%i') AS created_text,
                       DATE_FORMAT(o.paid_at, '%d/%m/%Y %H:%i') AS paid_text,
                       DATE_FORMAT(o.expires_at, '%d/%m/%Y') AS expires_text
                  FROM orders o JOIN plans p ON p.id = o.plan_id JOIN users u ON u.id = o.user_id`;

const newCode = () => 'CF' + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString('hex').toUpperCase();

const Order = {
  METHODS,

  // Giá luôn tính ở server từ bảng plans/coupons, không tin dữ liệu client.
  async create(userId, plan, method, couponCode) {
    const cp = await Coupon.apply(couponCode, plan.price);
    if (!cp.ok) return { error: cp.error };
    const amount = plan.price - cp.discount;
    const code = newCode();
    await db.query(
      `INSERT INTO orders (code, user_id, plan_id, amount, discount, coupon_code, method) VALUES (?,?,?,?,?,?,?)`,
      [code, userId, plan.id, amount, cp.discount, cp.code, method]);
    return { code, amount };
  },

  async byCode(code) {
    const [r] = await db.query(`${SELECT} WHERE o.code = ?`, [code]);
    return r[0] || null;
  },
  async byId(id) {
    const [r] = await db.query(`${SELECT} WHERE o.id = ?`, [id]);
    return r[0] || null;
  },
  async forUser(userId, limit = 20) {
    const [r] = await db.query(`${SELECT} WHERE o.user_id = ? ORDER BY o.id DESC LIMIT ?`, [userId, limit]);
    return r;
  },
  async adminList({ status, limit = 100 } = {}) {
    const w = status ? ' WHERE o.status = ?' : '';
    const [r] = await db.query(`${SELECT}${w} ORDER BY o.id DESC LIMIT ?`, status ? [status, limit] : [limit]);
    return r;
  },

  // Xác nhận thanh toán: VIP được cộng nối tiếp vào hạn hiện tại (nếu còn).
  async pay(id) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const [[o]] = await conn.query('SELECT id, user_id, plan_id, status, coupon_code FROM orders WHERE id = ? FOR UPDATE', [id]);
      if (!o) { await conn.rollback(); return { error: 'Không tìm thấy đơn hàng', status: 404 }; }
      if (o.status !== 'pending') { await conn.rollback(); return { error: 'Đơn hàng không ở trạng thái chờ thanh toán', status: 409 }; }
      const [[plan]] = await conn.query('SELECT months FROM plans WHERE id = ?', [o.plan_id]);
      const [[s]] = await conn.query(
        `SELECT GREATEST(NOW(), COALESCE(MAX(expires_at), NOW())) AS start_at
           FROM orders WHERE user_id = ? AND status = 'paid' FOR UPDATE`, [o.user_id]);
      await conn.query(
        `UPDATE orders SET status = 'paid', paid_at = NOW(), starts_at = ?, expires_at = DATE_ADD(?, INTERVAL ? MONTH) WHERE id = ?`,
        [s.start_at, s.start_at, plan.months, id]);
      if (o.coupon_code) await conn.query('UPDATE coupons SET used = used + 1 WHERE code = ?', [o.coupon_code]);
      await conn.commit();
      return { ok: true };
    } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  },

  async cancel(id) {
    const [r] = await db.query("UPDATE orders SET status = 'cancelled' WHERE id = ? AND status = 'pending'", [id]);
    return r.affectedRows > 0;
  },
};
module.exports = Order;

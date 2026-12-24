// Model Coupon: mã giảm giá theo phần trăm (bảng coupons).
const db = require('../config/db');

const Coupon = {
  // Trả về { ok, percent, discount, code } hoặc { ok:false, error }
  async apply(code, price) {
    code = String(code || '').trim().toUpperCase();
    if (!code) return { ok: true, percent: 0, discount: 0, code: null };
    const [[c]] = await db.query(
      `SELECT code, percent, max_uses, used, is_active,
              (expires_at IS NULL OR expires_at >= CURDATE()) AS date_ok
         FROM coupons WHERE code = ?`, [code]);
    if (!c || !c.is_active) return { ok: false, error: 'Mã giảm giá không tồn tại' };
    if (!c.date_ok) return { ok: false, error: 'Mã giảm giá đã hết hạn' };
    if (c.max_uses > 0 && c.used >= c.max_uses) return { ok: false, error: 'Mã giảm giá đã hết lượt sử dụng' };
    return { ok: true, code: c.code, percent: c.percent, discount: Math.floor(price * c.percent / 100) };
  },
};
module.exports = Coupon;

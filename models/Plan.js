// Model Plan: các gói VIP (bảng plans).
const db = require('../config/db');

const Plan = {
  async all() {
    const [r] = await db.query('SELECT id, code, name, months, price, description FROM plans WHERE is_active = 1 ORDER BY months');
    return r;
  },
  async find(id) {
    const [r] = await db.query('SELECT id, code, name, months, price, description FROM plans WHERE id = ? AND is_active = 1', [id]);
    return r[0] || null;
  },
};
module.exports = Plan;

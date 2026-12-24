// Model Stats: số liệu cho dashboard quản trị.
const db = require('../config/db');

const Stats = {
  async overview() {
    const one = async (sql) => (await db.query(sql))[0][0];
    const [u, m, v, r, o, vip] = await Promise.all([
      one('SELECT COUNT(*) AS n FROM users'),
      one('SELECT COUNT(*) AS n FROM movies'),
      one('SELECT COALESCE(SUM(views), 0) AS n FROM movies'),
      one('SELECT COUNT(*) AS n FROM reviews'),
      one("SELECT COUNT(*) AS n, COALESCE(SUM(amount), 0) AS revenue FROM orders WHERE status = 'paid'"),
      one("SELECT COUNT(DISTINCT user_id) AS n FROM orders WHERE status = 'paid' AND expires_at > NOW()"),
    ]);
    return { users: u.n, movies: m.n, views: Number(v.n), reviews: r.n, paidOrders: o.n, revenue: Number(o.revenue), activeVip: vip.n };
  },

  // Doanh thu 6 tháng gần nhất (đủ 6 mốc, tháng không có đơn = 0)
  async revenueByMonth() {
    const [[now]] = await db.query("SELECT YEAR(CURDATE()) AS y, MONTH(CURDATE()) AS m");
    const [rows] = await db.query(
      `SELECT DATE_FORMAT(paid_at, '%Y-%m') AS ym, SUM(amount) AS total FROM orders
        WHERE status = 'paid' AND paid_at >= DATE_FORMAT(DATE_SUB(CURDATE(), INTERVAL 5 MONTH), '%Y-%m-01')
        GROUP BY ym`);
    const map = Object.fromEntries(rows.map((r) => [r.ym, Number(r.total)]));
    const out = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.y, now.m - 1 - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      out.push({ label: `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`, total: map[ym] || 0 });
    }
    return out;
  },

  async viewsByCategory() {
    const [r] = await db.query('SELECT category, SUM(views) AS total FROM movies GROUP BY category ORDER BY total DESC');
    return r.map((x) => ({ category: x.category, total: Number(x.total) }));
  },
};
module.exports = Stats;

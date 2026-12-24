// Model User (+ giới hạn đăng nhập sai qua bảng login_attempts có sẵn).
const db = require('../config/db');

const User = {
  async findById(id) {
    const [r] = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [id]);
    return r[0] || null;
  },
  async findByEmail(email) {
    const [r] = await db.query('SELECT id, name, email, role, password_hash FROM users WHERE email = ?', [email]);
    return r[0] || null;
  },
  async create(name, email, hash) {
    const [r] = await db.query('INSERT INTO users (name, email, password_hash) VALUES (?,?,?)', [name, email, hash]);
    return r.insertId;
  },
  // Hạn VIP còn hiệu lực (chuỗi dd/mm/yyyy) hoặc null
  async vipUntil(id) {
    const [[r]] = await db.query(
      "SELECT DATE_FORMAT(MAX(expires_at), '%d/%m/%Y') AS until, COUNT(*) AS n FROM orders WHERE user_id = ? AND status = 'paid' AND expires_at > NOW()", [id]);
    return r.n > 0 ? r.until : null;
  },
  async updateName(id, name) { await db.query('UPDATE users SET name = ? WHERE id = ?', [name, id]); },
  async list(q = '', limit = 100) {
    const like = '%' + String(q).slice(0, 100).replace(/[\\%_]/g, '\\$&') + '%';
    const [r] = await db.query(
      `SELECT u.id, u.name, u.email, u.role, DATE_FORMAT(u.created_at, '%d/%m/%Y') AS created_text,
              (SELECT DATE_FORMAT(MAX(o.expires_at), '%d/%m/%Y') FROM orders o WHERE o.user_id = u.id AND o.status = 'paid' AND o.expires_at > NOW()) AS vip_until
         FROM users u WHERE u.name LIKE ? OR u.email LIKE ? ORDER BY u.id DESC LIMIT ?`, [like, like, limit]);
    return r;
  },
  async setRole(id, role) { const [r] = await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]); return r.affectedRows > 0; },
  async remove(id) { const [r] = await db.query('DELETE FROM users WHERE id = ?', [id]); return r.affectedRows > 0; },
  async updateHash(id, hash) { await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [hash, id]); },

  async failedAttempts(ip) {
    const [[r]] = await db.query('SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ? AND created_at > (NOW() - INTERVAL 15 MINUTE)', [ip]);
    return r.n;
  },
  async addFailed(ip) { await db.query('INSERT INTO login_attempts (ip) VALUES (?)', [ip]); },
  async clearFailed(ip) { await db.query('DELETE FROM login_attempts WHERE ip = ?', [ip]); },
};

module.exports = User;

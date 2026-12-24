// Model Favorite: bảng favorites (khóa chính user_id + movie_id).
const db = require('../config/db');

const Favorite = {
  async has(userId, movieId) {
    const [r] = await db.query('SELECT 1 FROM favorites WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
    return r.length > 0;
  },
  // Bật/tắt, trả về trạng thái mới
  async toggle(userId, movieId) {
    const [d] = await db.query('DELETE FROM favorites WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
    if (d.affectedRows > 0) return false;
    await db.query('INSERT INTO favorites (user_id, movie_id) VALUES (?, ?)', [userId, movieId]);
    return true;
  },
};

module.exports = Favorite;

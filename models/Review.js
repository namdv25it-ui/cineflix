// Model Review: bảng reviews (mỗi người 1 đánh giá / phim, gửi lại = cập nhật).
const db = require('../config/db');

const Review = {
  async forMovie(movieId, limit = 50) {
    const [rows] = await db.query(
      `SELECT u.name, r.rating, r.comment, UNIX_TIMESTAMP(r.created_at) AS ts
         FROM reviews r JOIN users u ON u.id = r.user_id
        WHERE r.movie_id = ? ORDER BY r.created_at DESC, r.id DESC LIMIT ?`, [movieId, limit]);
    return rows;
  },
  async save(movieId, userId, rating, comment) {
    await db.query(
      `INSERT INTO reviews (movie_id, user_id, rating, comment) VALUES (?,?,?,?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment), created_at = NOW()`,
      [movieId, userId, rating, comment]);
  },
  async latest(limit = 50) {
    const [r] = await db.query(
      `SELECT r.id, r.rating, r.comment, u.name AS user_name, m.title AS movie_title, m.id AS movie_id,
              DATE_FORMAT(r.created_at, '%d/%m/%Y %H:%i') AS created_text
         FROM reviews r JOIN users u ON u.id = r.user_id JOIN movies m ON m.id = r.movie_id
        ORDER BY r.created_at DESC, r.id DESC LIMIT ?`, [limit]);
    return r;
  },
  async remove(id) { const [r] = await db.query('DELETE FROM reviews WHERE id = ?', [id]); return r.affectedRows > 0; },
  async count(movieId) {
    const [[r]] = await db.query('SELECT COUNT(*) AS n FROM reviews WHERE movie_id = ?', [movieId]);
    return r.n;
  },
};

module.exports = Review;

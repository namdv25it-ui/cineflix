// Model History: lịch sử xem + vị trí đang xem dở (bảng watch_history).
const db = require('../config/db');

const History = {
  async save(userId, movieId, episode, position, duration) {
    await db.query(
      `INSERT INTO watch_history (user_id, movie_id, episode, position, duration) VALUES (?,?,?,?,?)
       ON DUPLICATE KEY UPDATE episode = VALUES(episode), position = VALUES(position),
                               duration = VALUES(duration), updated_at = NOW()`,
      [userId, movieId, episode, position, duration]);
  },
  async get(userId, movieId) {
    const [r] = await db.query('SELECT episode, position, duration FROM watch_history WHERE user_id = ? AND movie_id = ?', [userId, movieId]);
    return r[0] || null;
  },
  async recent(userId, limit = 12) {
    const [r] = await db.query(
      `SELECT m.id, m.title, m.poster, m.type, h.episode, h.position, h.duration
         FROM watch_history h JOIN movies m ON m.id = h.movie_id
        WHERE h.user_id = ? ORDER BY h.updated_at DESC LIMIT ?`, [userId, limit]);
    return r;
  },
};
module.exports = History;

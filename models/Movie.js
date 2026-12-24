// Model Movie: toàn bộ truy vấn bảng movies + movie_cast (prepared statement, chống SQL injection).
const db = require('../config/db');

const CATEGORIES = ['Action', 'Sci-Fi', 'Drama', 'Animation', 'Horror'];
const TYPES = ['movie', 'series', 'anime'];
const CATEGORY_VI = { Action: 'Hành Động', 'Sci-Fi': 'Khoa Học Viễn Tưởng', Drama: 'Tâm Lý', Animation: 'Hoạt Hình', Horror: 'Kinh Dị' };

const ORDERS = {
  popular: 'm.views DESC, m.id ASC',
  rating: 'm.rating DESC, m.views DESC, m.id ASC',
  latest: 'm.year DESC, m.created_at DESC, m.id DESC',
};

const dto = (r) => ({
  id: r.id, title: r.title, englishTitle: r.english_title, category: r.category, type: r.type,
  year: r.year, rating: Number(r.rating), duration: r.duration, badge: r.badge,
  poster: r.poster, backdrop: r.backdrop, description: r.description, episodes: r.episodes,
  videoUrl: r.video_url, trailerUrl: r.trailer_url, views: r.views, isFeatured: !!r.is_featured,
  isVip: !!r.is_vip,
});

const FROM = 'movies m LEFT JOIN movie_vip v ON v.movie_id = m.id';
const COLS = 'm.*, (v.movie_id IS NOT NULL) AS is_vip';

const Movie = {
  CATEGORIES, TYPES, CATEGORY_VI,

  // Lọc / tìm kiếm / sắp xếp / phân trang
  async search({ type, category, q, sort = 'popular', limit = 12, page = 1, userId, vip } = {}) {
    const where = [], p = [];
    if (type) { where.push('m.type = ?'); p.push(type); }
    if (category && category !== 'all') { where.push('m.category = ?'); p.push(category); }
    if (q) {
      const like = '%' + q.slice(0, 100).replace(/[\\%_]/g, '\\$&') + '%';
      where.push('(m.title LIKE ? OR m.english_title LIKE ? OR EXISTS (SELECT 1 FROM movie_cast c WHERE c.movie_id = m.id AND c.name LIKE ?))');
      p.push(like, like, like);
    }
    if (vip) where.push('v.movie_id IS NOT NULL');
    if (userId) { where.push('m.id IN (SELECT movie_id FROM favorites WHERE user_id = ?)'); p.push(userId); }
    const w = where.length ? ' WHERE ' + where.join(' AND ') : '';
    limit = Math.max(1, Math.min(100, +limit || 12));
    page = Math.max(1, +page || 1);

    const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM ${FROM}${w}`, p);
    const [rows] = await db.query(
      `SELECT ${COLS} FROM ${FROM}${w} ORDER BY ${ORDERS[sort] || ORDERS.popular} LIMIT ? OFFSET ?`,
      [...p, limit, (page - 1) * limit]
    );
    return { movies: rows.map(dto), total, page, pages: Math.max(1, Math.ceil(total / limit)) };
  },

  async featured(n = 5) {
    const [rows] = await db.query(`SELECT ${COLS} FROM ${FROM} WHERE m.is_featured = 1 ORDER BY m.views DESC, m.id ASC LIMIT ?`, [n]);
    return rows.map(dto);
  },

  async find(id) {
    const [rows] = await db.query(`SELECT ${COLS} FROM ${FROM} WHERE m.id = ?`, [id]);
    if (!rows[0]) return null;
    const m = dto(rows[0]);
    [m.cast] = await db.query('SELECT name, role, img FROM movie_cast WHERE movie_id = ? ORDER BY sort_order, id', [id]);
    return m;
  },

  // Phim cùng thể loại (gợi ý ở trang chi tiết)
  async related(id, category, n = 5) {
    const [rows] = await db.query(
      `SELECT ${COLS} FROM ${FROM} WHERE m.category = ? AND m.id <> ? ORDER BY m.rating DESC, m.views DESC LIMIT ?`, [category, id, n]);
    return rows.map(dto);
  },

  async exists(id) {
    const [r] = await db.query('SELECT 1 FROM movies WHERE id = ?', [id]);
    return r.length > 0;
  },

  async addView(id) { await db.query('UPDATE movies SET views = views + 1 WHERE id = ?', [id]); },

  // Thêm / sửa phim + danh sách diễn viên trong 1 transaction
  async save(id, d) {
    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      const v = [d.title, d.englishTitle, d.category, d.type, d.year, d.rating, d.duration, d.badge, d.poster,
        d.backdrop, d.description, d.episodes, d.videoUrl, d.trailerUrl, d.isFeatured ? 1 : 0];
      if (id == null) {
        const [r] = await conn.query(
          `INSERT INTO movies (title, english_title, category, type, year, rating, duration, badge, poster,
             backdrop, description, episodes, video_url, trailer_url, is_featured) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, v);
        id = r.insertId;
      } else {
        await conn.query(
          `UPDATE movies SET title=?, english_title=?, category=?, type=?, year=?, rating=?, duration=?, badge=?,
             poster=?, backdrop=?, description=?, episodes=?, video_url=?, trailer_url=?, is_featured=? WHERE id=?`, [...v, id]);
      }
      if (d.isVip) await conn.query('INSERT IGNORE INTO movie_vip (movie_id) VALUES (?)', [id]);
      else await conn.query('DELETE FROM movie_vip WHERE movie_id = ?', [id]);
      await conn.query('DELETE FROM movie_cast WHERE movie_id = ?', [id]);
      for (const [i, c] of d.cast.entries()) {
        await conn.query('INSERT INTO movie_cast (movie_id, name, role, img, sort_order) VALUES (?,?,?,?,?)', [id, c.name, c.role, c.img, i]);
      }
      await conn.commit();
      return id;
    } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  },

  async remove(id) {
    const [r] = await db.query('DELETE FROM movies WHERE id = ?', [id]);
    return r.affectedRows > 0;
  },
};

module.exports = Movie;

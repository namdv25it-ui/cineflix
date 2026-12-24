// Controller API JSON cho các thao tác AJAX (jQuery): đánh giá, yêu thích, lượt xem, tìm kiếm.
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const Favorite = require('../models/Favorite');
const History = require('../models/History');

exports.movies = async (req, res) => {
  const { type, category, q, sort, limit, page } = req.query;
  res.json(await Movie.search({ type, category, q: String(q || '').trim(), sort, limit, page }));
};

exports.suggest = async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.json({ movies: [] });
  const { movies } = await Movie.search({ q, limit: 5 });
  res.json({ movies: movies.map(({ id, title, englishTitle, poster, year }) => ({ id, title, englishTitle, poster, year })) });
};

exports.view = async (req, res) => {
  const id = +req.params.id;
  if (!(await Movie.exists(id))) return res.status(404).json({ error: 'Không tìm thấy phim' });
  const seen = req.session.viewed || [];
  if (!seen.includes(id)) { req.session.viewed = [...seen.slice(-50), id]; await Movie.addView(id); }
  res.json({ ok: true });
};

exports.saveReview = async (req, res) => {
  const { movieId, rating, comment } = req.valid;
  if (!(await Movie.exists(movieId))) return res.status(404).json({ error: 'Không tìm thấy phim' });
  await Review.save(movieId, req.user.id, rating, comment);
  res.status(201).json({ ok: true, reviews: await Review.forMovie(movieId) });
};

exports.toggleFavorite = async (req, res) => {
  const movieId = +req.body.movieId;
  if (!(await Movie.exists(movieId))) return res.status(404).json({ error: 'Không tìm thấy phim' });
  res.json({ favorited: await Favorite.toggle(req.user.id, movieId) });
};

// Lưu vị trí đang xem (AJAX, gọi định kỳ từ trình phát) để "xem tiếp" lần sau
exports.saveHistory = async (req, res) => {
  const { movieId, episode, position, duration } = req.valid;
  if (!(await Movie.exists(movieId))) return res.status(404).json({ error: 'Không tìm thấy phim' });
  await History.save(req.user.id, movieId, episode, position, duration);
  res.json({ ok: true });
};

exports.me = (req, res) => res.json({ user: req.user || null });

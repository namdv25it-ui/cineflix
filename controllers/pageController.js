// Controller các trang giao diện (render EJS). Dữ liệu lấy từ Model.
const Movie = require('../models/Movie');
const Review = require('../models/Review');
const Favorite = require('../models/Favorite');
const History = require('../models/History');

const PRESETS = {
  trending: { sort: 'rating', title: 'Phim Thịnh Hành' },
  latest: { sort: 'latest', title: 'Mới Cập Nhật' },
  series: { type: 'series', title: 'Phim Bộ' },
  anime: { type: 'anime', title: 'Anime' },
  vip: { vip: true, title: 'Phim VIP' },
};

exports.home = async (req, res) => {
  const [hero, trending, latest] = await Promise.all([
    Movie.featured(5),
    Movie.search({ sort: 'popular', limit: 5 }),
    Movie.search({ sort: 'latest', limit: 5 }),
  ]);
  res.render('home', { title: 'CineFlix Pro - Xem Phim Trực Tuyến', page: 'home', hero, trending: trending.movies, latest: latest.movies, Movie });
};

// Trang danh mục. Nếu request AJAX (?partial=1) chỉ trả về phần lưới phim để jQuery thay vào trang.
async function catalog(req, res, forceFav = false) {
  const q = String(req.query.q || '').trim();
  const preset = PRESETS[req.query.filter] || {};
  const filters = {
    type: req.query.type || preset.type || '',
    category: req.query.category || 'all',
    sort: req.query.sort || preset.sort || 'popular',
    q, page: req.query.page, limit: 10, vip: !!preset.vip,
    userId: forceFav ? req.user.id : null,
  };
  if (filters.type && !Movie.TYPES.includes(filters.type)) filters.type = '';
  if (filters.category !== 'all' && !Movie.CATEGORIES.includes(filters.category)) filters.category = 'all';

  const result = await Movie.search(filters);
  if (req.query.partial) return res.render('partials/movie-grid', { ...result, layout: false });

  const heading = forceFav ? 'Phim Yêu Thích' : q ? 'Kết quả tìm kiếm' : preset.title || 'Kho Tàng Phim Ảnh';
  const sub = forceFav ? 'Danh sách phim bạn đã lưu.' : q ? `Từ khóa: "${q}"` : 'Hàng ngàn bộ phim bom tấn chất lượng cao đang chờ bạn khám phá.';
  res.render('catalog', { title: heading + ' - CineFlix Pro', page: req.query.filter || (forceFav ? 'favorites' : 'catalog'), heading, sub, filters, ...result, Movie, forceFav });
}
exports.catalog = (req, res) => catalog(req, res, false);
exports.favorites = (req, res) => catalog(req, res, true);

exports.detail = async (req, res) => {
  const id = +req.params.id;
  const movie = await Movie.find(id);
  if (!movie) return res.status(404).render('error', { code: 404, message: 'Không tìm thấy phim này.' });
  const [reviews, isFavorite, related] = await Promise.all([
    Review.forMovie(id),
    req.user ? Favorite.has(req.user.id, id) : false,
    Movie.related(id, movie.category, 5),
  ]);
  res.render('detail', { title: movie.title + ' - CineFlix Pro', page: 'detail', movie, reviews, isFavorite, related, Movie });
};

exports.watch = async (req, res) => {
  const movie = await Movie.find(+req.params.id);
  if (!movie) return res.status(404).render('error', { code: 404, message: 'Không tìm thấy phim này.' });
  const ep = Math.max(1, Math.min(movie.episodes, parseInt(req.query.ep, 10) || 1));
  // Phim VIP: chỉ nhúng nguồn video khi người xem là VIP/admin
  const locked = movie.isVip && !(req.user && req.user.isVip);
  if (locked) movie.videoUrl = null;
  // "Xem tiếp": nếu lần trước dừng ở đúng tập này thì nhảy tới vị trí đó
  let resume = 0;
  if (!locked && req.user) {
    const h = await History.get(req.user.id, movie.id);
    if (h && h.episode === ep && h.duration && h.position < h.duration - 15) resume = h.position;
  }
  res.render('watch', { title: 'Xem ' + movie.title + ' - CineFlix Pro', page: 'watch', movie, ep, locked, resume });
};

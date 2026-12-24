const router = require('express').Router();
const page = require('../controllers/pageController');
const shop = require('../controllers/shopController');
const account = require('../controllers/accountController');
const admin = require('../controllers/adminController');
const { requireLogin, requireAdmin } = require('../middlewares/auth');

router.get('/', page.home);
router.get('/movies', page.catalog);
router.get('/movies/:id(\\d+)', page.detail);
router.get('/watch/:id(\\d+)', page.watch);
router.get('/favorites', requireLogin, page.favorites);

// Thương mại: gói VIP, thanh toán, đơn hàng
router.get('/pricing', shop.pricing);
router.get('/checkout/:planId(\\d+)', requireLogin, shop.checkout);
router.get('/orders/:code([A-Za-z0-9]+)', requireLogin, shop.order);
router.get('/account', requireLogin, account.index);

// Quản trị
router.get('/admin', requireAdmin, admin.dashboard);
router.get('/admin/movies', requireAdmin, admin.index);
router.get('/admin/movies/new', requireAdmin, admin.form);
router.get('/admin/movies/:id(\\d+)/edit', requireAdmin, admin.form);
router.get('/admin/users', requireAdmin, admin.users);
router.get('/admin/orders', requireAdmin, admin.orders);
router.get('/admin/reviews', requireAdmin, admin.reviews);

module.exports = router;

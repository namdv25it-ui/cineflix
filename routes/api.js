const router = require('express').Router();
const v = require('../middlewares/validate');
const { requireLogin, requireAdmin } = require('../middlewares/auth');
const auth = require('../controllers/authController');
const api = require('../controllers/apiController');
const shop = require('../controllers/shopController');
const account = require('../controllers/accountController');
const admin = require('../controllers/adminController');

router.get('/me', api.me);
router.post('/auth/register', v.run(v.register), auth.register);
router.post('/auth/login', v.run(v.login), auth.login);
router.post('/auth/logout', auth.logout);

router.get('/movies', api.movies);
router.get('/suggest', api.suggest);
router.post('/movies/:id(\\d+)/view', api.view);

router.post('/reviews', requireLogin, v.run(v.review), api.saveReview);
router.post('/favorites/toggle', requireLogin, api.toggleFavorite);
router.post('/history', requireLogin, v.run(v.history), api.saveHistory);

router.put('/account', requireLogin, v.run(v.profile), account.updateProfile);
router.post('/account/password', requireLogin, v.run(v.password), account.changePassword);

router.post('/coupons/check', requireLogin, v.run(v.coupon), shop.checkCoupon);
router.post('/orders', requireLogin, v.run(v.checkout), shop.createOrder);
router.post('/orders/:code([A-Za-z0-9]+)/pay', requireLogin, shop.payOrder);
router.post('/orders/:code([A-Za-z0-9]+)/cancel', requireLogin, shop.cancelOrder);

router.post('/admin/movies', requireAdmin, v.run(v.movie), admin.create);
router.put('/admin/movies/:id(\\d+)', requireAdmin, v.run(v.movie), admin.update);
router.delete('/admin/movies/:id(\\d+)', requireAdmin, admin.remove);
router.patch('/admin/users/:id(\\d+)/role', requireAdmin, v.run(v.role), admin.setRole);
router.delete('/admin/users/:id(\\d+)', requireAdmin, admin.removeUser);
router.post('/admin/orders/:id(\\d+)/status', requireAdmin, v.run(v.orderStatus), admin.setOrderStatus);
router.delete('/admin/reviews/:id(\\d+)', requireAdmin, admin.removeReview);

module.exports = router;

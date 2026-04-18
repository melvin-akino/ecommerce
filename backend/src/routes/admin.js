const router = require('express').Router();
const { User, Order, Product, Review, Coupon } = require('../models');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { body } = require('express-validator');
const { validate, sanitizeBody } = require('../middleware/validate');
const { paginate, paginateMeta } = require('../utils/helpers');
const { Op, fn, col, literal } = require('sequelize');

router.use(authenticate, requireAdmin);

// Dashboard stats
router.get('/stats', async (req, res, next) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [totalOrders, todayOrders, totalRevenue, monthRevenue, totalUsers, totalProducts, pendingOrders] =
      await Promise.all([
        Order.count(),
        Order.count({ where: { created_at: { [Op.gte]: startOfDay } } }),
        Order.sum('total_amount', { where: { payment_status: 'paid' } }),
        Order.sum('total_amount', { where: { payment_status: 'paid', created_at: { [Op.gte]: startOfMonth } } }),
        User.count({ where: { role: 'customer' } }),
        Product.count({ where: { is_active: true } }),
        Order.count({ where: { status: 'pending' } }),
      ]);

    res.json({
      total_orders: totalOrders,
      today_orders: todayOrders,
      total_revenue: totalRevenue || 0,
      month_revenue: monthRevenue || 0,
      total_users: totalUsers,
      total_products: totalProducts,
      pending_orders: pendingOrders,
    });
  } catch (e) { next(e); }
});

// Customer management
router.get('/customers', async (req, res, next) => {
  try {
    const { page, limit, search, status } = req.query;
    const { limit: lim, offset, page: pg } = paginate(page, limit);
    const where = { role: 'customer' };
    if (status === 'active') where.is_active = true;
    if (status === 'banned') where.is_active = false;
    if (search) {
      where[Op.or] = [
        { email: { [Op.like]: `%${search}%` } },
        { first_name: { [Op.like]: `%${search}%` } },
        { last_name: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await User.findAndCountAll({ where, limit: lim, offset, order: [['created_at', 'DESC']] });
    res.json({ customers: rows, meta: paginateMeta(count, pg, lim) });
  } catch (e) { next(e); }
});

router.patch('/customers/:id/ban', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.role !== 'customer') return res.status(400).json({ error: 'Cannot ban non-customer' });
    await user.update({ is_active: false });
    res.json({ message: 'Customer banned', user: user.toJSON() });
  } catch (e) { next(e); }
});

router.patch('/customers/:id/unban', async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    await user.update({ is_active: true });
    res.json({ message: 'Customer unbanned', user: user.toJSON() });
  } catch (e) { next(e); }
});

// Coupon management
router.get('/coupons', async (req, res, next) => {
  try {
    const coupons = await Coupon.findAll({ order: [['created_at', 'DESC']] });
    res.json({ coupons });
  } catch (e) { next(e); }
});

router.post('/coupons',
  sanitizeBody,
  [
    body('code').trim().notEmpty().toUpperCase(),
    body('type').isIn(['percentage', 'fixed']),
    body('value').isFloat({ min: 0 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const coupon = await Coupon.create({ ...req.body, code: req.body.code.toUpperCase() });
      res.status(201).json({ coupon });
    } catch (e) { next(e); }
  }
);

router.patch('/coupons/:id', sanitizeBody, async (req, res, next) => {
  try {
    const coupon = await Coupon.findByPk(req.params.id);
    if (!coupon) return res.status(404).json({ error: 'Coupon not found' });
    await coupon.update(req.body);
    res.json({ coupon });
  } catch (e) { next(e); }
});

router.delete('/coupons/:id', async (req, res, next) => {
  try {
    await Coupon.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Coupon deleted' });
  } catch (e) { next(e); }
});

// Pending reviews
router.get('/reviews/pending', async (req, res, next) => {
  try {
    const reviews = await Review.findAll({
      where: { is_approved: false },
      include: [
        { model: User, as: 'user', attributes: ['id', 'first_name', 'last_name', 'email'] },
        { model: Product, as: 'product', attributes: ['id', 'name', 'slug'] },
      ],
      order: [['created_at', 'ASC']],
    });
    const { User: U, Product: P } = require('../models');
    res.json({ reviews });
  } catch (e) { next(e); }
});

module.exports = router;

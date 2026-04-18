const router = require('express').Router();
const { body } = require('express-validator');
const { Review, Product, User } = require('../models');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validate, sanitizeBody } = require('../middleware/validate');
const { paginate, paginateMeta } = require('../utils/helpers');

router.get('/product/:productId', async (req, res, next) => {
  try {
    const { page, limit } = req.query;
    const { limit: lim, offset, page: pg } = paginate(page, limit);
    const { count, rows } = await Review.findAndCountAll({
      where: { product_id: req.params.productId, is_approved: true },
      include: [{ model: User, as: 'user', attributes: ['id', 'first_name', 'last_name', 'avatar'] }],
      limit: lim, offset, order: [['created_at', 'DESC']],
    });
    res.json({ reviews: rows, meta: paginateMeta(count, pg, lim) });
  } catch (e) { next(e); }
});

router.post('/',
  authenticate, sanitizeBody,
  [
    body('product_id').isUUID(),
    body('rating').isInt({ min: 1, max: 5 }),
    body('body').optional().trim().isLength({ max: 2000 }),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { product_id, rating, title, body: reviewBody, order_id } = req.body;
      const existing = await Review.findOne({ where: { user_id: req.user.id, product_id } });
      if (existing) return res.status(409).json({ error: 'You have already reviewed this product' });

      const review = await Review.create({
        user_id: req.user.id, product_id, rating, title, body: reviewBody, order_id,
        is_approved: false,
      });

      // Recalculate product rating
      const allReviews = await Review.findAll({ where: { product_id, is_approved: true } });
      const avg = allReviews.reduce((s, r) => s + r.rating, 0) / (allReviews.length || 1);
      await Product.update(
        { rating_average: avg.toFixed(2), rating_count: allReviews.length },
        { where: { id: product_id } }
      );

      res.status(201).json({ review, message: 'Review submitted and pending approval' });
    } catch (e) { next(e); }
  }
);

// Admin: approve/reject
router.patch('/:id/approve', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const review = await Review.findByPk(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found' });
    await review.update({ is_approved: true });
    res.json({ review });
  } catch (e) { next(e); }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    await Review.destroy({ where: { id: req.params.id } });
    res.json({ message: 'Review deleted' });
  } catch (e) { next(e); }
});

module.exports = router;

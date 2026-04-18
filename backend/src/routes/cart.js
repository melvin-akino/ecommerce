const router = require('express').Router();
const { body } = require('express-validator');
const cartController = require('../controllers/cartController');
const { optionalAuth } = require('../middleware/auth');
const { validate, sanitizeBody } = require('../middleware/validate');

router.use(optionalAuth);

router.get('/', cartController.getCart);
router.post('/items',
  sanitizeBody,
  [body('product_id').isUUID(), body('quantity').isInt({ min: 1 })],
  validate,
  cartController.addItem
);
router.patch('/items/:itemId',
  [body('quantity').isInt({ min: 0 })],
  validate,
  cartController.updateItem
);
router.delete('/items/:itemId', cartController.removeItem);
router.delete('/', cartController.clearCart);
router.post('/coupon', [body('code').trim().notEmpty()], validate, cartController.applyCoupon);

module.exports = router;

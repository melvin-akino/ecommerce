const router = require('express').Router();
const { body } = require('express-validator');
const orderController = require('../controllers/orderController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validate, sanitizeBody } = require('../middleware/validate');

router.post('/',
  authenticate, sanitizeBody,
  [
    body('payment_method').isIn(['gcash', 'maya', 'dragonpay', 'paypal', 'cod']),
    body('shipping_address').isObject(),
    body('shipping_address.first_name').notEmpty(),
    body('shipping_address.last_name').notEmpty(),
    body('shipping_address.phone').notEmpty(),
    body('shipping_address.address_line1').notEmpty(),
    body('shipping_address.city').notEmpty(),
    body('shipping_address.province').notEmpty(),
    body('shipping_address.postal_code').notEmpty(),
  ],
  validate,
  orderController.createOrder
);

router.get('/', authenticate, orderController.getOrders);
router.get('/:id', authenticate, orderController.getOrder);
router.patch('/:id/cancel', authenticate, orderController.cancelOrder);

// Admin routes
router.get('/admin/all', authenticate, requireAdmin, orderController.adminGetOrders);
router.patch('/admin/:id', authenticate, requireAdmin, sanitizeBody, orderController.adminUpdateOrder);

module.exports = router;

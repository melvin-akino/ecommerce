const router = require('express').Router();
const { body } = require('express-validator');
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

router.post('/gcash/:orderId', authenticate, paymentController.initiateGCash);
router.post('/maya/:orderId', authenticate, paymentController.initiateMaya);
router.post('/dragonpay/:orderId', authenticate, paymentController.initiateDragonPay);
router.post('/paypal/:orderId', authenticate, paymentController.initiatePayPal);

router.post('/paypal/capture',
  authenticate,
  [body('paypalOrderId').notEmpty(), body('orderId').isUUID()],
  validate,
  paymentController.capturePayPal
);

// Webhooks (no auth — verified via signature)
router.post('/webhooks/paymongo', express_raw(), paymentController.payMongoWebhook);
router.get('/callbacks/dragonpay', paymentController.dragonPayCallback);

function express_raw() {
  return require('express').raw({ type: 'application/json' });
}

module.exports = router;

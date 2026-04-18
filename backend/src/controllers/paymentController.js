const { Order } = require('../models');
const paymentService = require('../services/paymentService');
const logger = require('../utils/logger');

exports.initiateGCash = async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.orderId, user_id: req.user.id } });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (order.payment_status === 'paid') return res.status(400).json({ error: 'Order already paid' });

    const source = await paymentService.createGCashPayment(order);
    await order.update({ payment_reference: source.id, payment_data: source });

    res.json({ redirect_url: source.attributes.redirect.checkout_url, source_id: source.id });
  } catch (error) {
    next(error);
  }
};

exports.initiateMaya = async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.orderId, user_id: req.user.id } });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const source = await paymentService.createMayaPayment(order);
    await order.update({ payment_reference: source.id, payment_data: source });

    res.json({ redirect_url: source.attributes.redirect.checkout_url, source_id: source.id });
  } catch (error) {
    next(error);
  }
};

exports.initiateDragonPay = async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.orderId, user_id: req.user.id } });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    order.user_email = req.user.email;
    const result = await paymentService.createDragonPayTransaction(order);
    await order.update({ payment_reference: result.txnid });

    res.json({ redirect_url: result.url });
  } catch (error) {
    next(error);
  }
};

exports.initiatePayPal = async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.orderId, user_id: req.user.id } });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const paypalOrder = await paymentService.createPayPalOrder(order);
    await order.update({ payment_reference: paypalOrder.id, payment_data: paypalOrder });

    const approvalUrl = paypalOrder.links.find((l) => l.rel === 'approve')?.href;
    res.json({ redirect_url: approvalUrl, paypal_order_id: paypalOrder.id });
  } catch (error) {
    next(error);
  }
};

exports.capturePayPal = async (req, res, next) => {
  try {
    const { paypalOrderId, orderId } = req.body;
    const order = await Order.findOne({ where: { id: orderId, user_id: req.user.id } });
    if (!order) return res.status(404).json({ error: 'Order not found' });

    const capture = await paymentService.capturePayPalOrder(paypalOrderId);

    if (capture.status === 'COMPLETED') {
      await order.update({ payment_status: 'paid', status: 'confirmed', payment_data: capture });
    }

    res.json({ success: capture.status === 'COMPLETED', capture });
  } catch (error) {
    next(error);
  }
};

// PayMongo webhook
exports.payMongoWebhook = async (req, res, next) => {
  try {
    const signature = req.headers['paymongo-signature'];
    const isValid = paymentService.verifyPayMongoWebhook(JSON.stringify(req.body), signature);
    if (!isValid) return res.status(400).json({ error: 'Invalid signature' });

    const event = req.body.data;
    if (event.attributes.type === 'source.chargeable') {
      const sourceId = event.attributes.data.id;
      const order = await Order.findOne({ where: { payment_reference: sourceId } });
      if (order) {
        await paymentService.createPayMongoPaymentIntent(order, sourceId);
        await order.update({ payment_status: 'paid', status: 'confirmed' });
      }
    }

    res.json({ received: true });
  } catch (error) {
    next(error);
  }
};

// DragonPay callback
exports.dragonPayCallback = async (req, res, next) => {
  try {
    const isValid = paymentService.verifyDragonPayCallback(req.query);
    if (!isValid) return res.status(400).json({ error: 'Invalid signature' });

    const { txnid, status, refno } = req.query;
    const order = await Order.findOne({ where: { order_number: txnid } });

    if (order && status === 'S') {
      await order.update({ payment_status: 'paid', status: 'confirmed', payment_data: req.query });
    } else if (order && status === 'F') {
      await order.update({ payment_status: 'failed' });
    }

    res.send('result=OK');
  } catch (error) {
    next(error);
  }
};

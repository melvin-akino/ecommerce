const router = require('express').Router();
const { authenticate, requireAdmin } = require('../middleware/auth');
const { Order } = require('../models');
const shippingService = require('../services/shippingService');

router.post('/book/:orderId',
  authenticate, requireAdmin,
  async (req, res, next) => {
    try {
      const { courier } = req.body;
      const order = await Order.findByPk(req.params.orderId, { include: ['items'] });
      if (!order) return res.status(404).json({ error: 'Order not found' });

      let result;
      if (courier === 'lbc') result = await shippingService.createLBCShipment(order);
      else if (courier === 'jnt') result = await shippingService.createJNTShipment(order);
      else if (courier === 'ninjavan') result = await shippingService.createNinjaVanShipment(order);
      else return res.status(400).json({ error: 'Invalid courier' });

      await order.update({
        shipping_courier: courier,
        tracking_number: result.tracking_number,
        status: 'shipped',
        shipped_at: new Date(),
      });

      res.json({ tracking_number: result.tracking_number, label_url: result.label_url });
    } catch (e) { next(e); }
  }
);

router.get('/track/:orderId', authenticate, async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.orderId, user_id: req.user.id } });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (!order.tracking_number) return res.status(400).json({ error: 'No tracking number yet' });

    let tracking;
    if (order.shipping_courier === 'lbc') tracking = await shippingService.getLBCTracking(order.tracking_number);
    else if (order.shipping_courier === 'ninjavan') tracking = await shippingService.getNinjaVanTracking(order.tracking_number);
    else tracking = { tracking_number: order.tracking_number, message: 'Track on courier website' };

    res.json({ tracking });
  } catch (e) { next(e); }
});

router.get('/rates', async (req, res) => {
  const { province } = req.query;
  const luzon = ['Metro Manila', 'Bulacan', 'Cavite', 'Laguna', 'Rizal', 'Batangas'];
  let rate = 80;
  if (province && !luzon.includes(province)) rate = province.includes('Cebu') || province.includes('Iloilo') ? 150 : 200;
  res.json({ rate, province, estimated_days: rate === 80 ? '1-3' : rate === 150 ? '3-5' : '5-7' });
});

module.exports = router;

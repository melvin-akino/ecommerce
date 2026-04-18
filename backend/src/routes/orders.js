const express = require('express');
const pool = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

const generateOrderNumber = () => {
  return 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
};

// Create order
router.post('/', async (req, res) => {
  try {
    const { shippingAddress, shippingMethod, paymentMethod } = req.body;

    if (!shippingAddress || !shippingMethod || !paymentMethod) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const [cartItems] = await pool.execute(`
      SELECT c.*, p.price FROM carts c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
    `, [req.userId]);

    if (!cartItems || !cartItems.length) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    const subtotal = (cartItems || []).reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shippingFee = 100;
    const tax = subtotal * 0.12;
    const discount = 0;
    const total = subtotal + shippingFee + tax - discount;

    const orderNumber = generateOrderNumber();
    const [orderResult] = await pool.execute(`
      INSERT INTO orders (order_number, user_id, subtotal, shipping_fee, tax, discount, total, payment_method, shipping_method)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [orderNumber, req.userId, subtotal, shippingFee, tax, discount, total, paymentMethod, shippingMethod]);

    const orderId = orderResult.insertId;

    for (const item of cartItems) {
      await pool.execute(`
        INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES (?, ?, ?, ?)
      `, [orderId, item.product_id, item.quantity, item.price]);

      await pool.execute('UPDATE products SET stock = stock - ? WHERE id = ?',
        [item.quantity, item.product_id]);
    }

    await pool.execute(`
      INSERT INTO shipping_addresses (order_id, firstname, lastname, phone, email, address, city, province, postal_code)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [orderId, shippingAddress.firstname, shippingAddress.lastname, shippingAddress.phone,
        shippingAddress.email, shippingAddress.address, shippingAddress.city,
        shippingAddress.province, shippingAddress.postal_code]);

    await pool.execute('INSERT INTO payments (order_id, user_id, amount, payment_method, reference_number, status) VALUES (?, ?, ?, ?, ?, ?)',
      [orderId, req.userId, total, paymentMethod, 'REF-' + orderId, 'pending']);

    await pool.execute('DELETE FROM carts WHERE user_id = ?', [req.userId]);

    res.status(201).json({
      message: 'Order created successfully',
      order: { id: orderId, order_number: orderNumber, total, payment_method: paymentMethod },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user orders
router.get('/', async (req, res) => {
  try {
    const [orders] = await pool.execute('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [req.userId]);
    res.json(orders || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get order details
router.get('/:orderId', async (req, res) => {
  try {
    const [orders] = await pool.execute('SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [req.params.orderId, req.userId]);

    if (!orders || !orders.length) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orders[0];

    const [items] = await pool.execute(`
      SELECT oi.*, p.name, p.slug, p.image FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `, [order.id]);
    order.items = items || [];

    const [addresses] = await pool.execute('SELECT * FROM shipping_addresses WHERE order_id = ?', [order.id]);
    if (addresses && addresses.length) {
      order.shippingAddress = addresses[0];
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

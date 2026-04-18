const express = require('express');
const pool = require('../db/connection');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);
router.use(authorizeRole(['admin']));

// Get all products
router.get('/products', async (req, res) => {
  try {
    const [products] = await pool.execute(`
      SELECT p.*, c.name as category_name FROM products p
      JOIN categories c ON p.category_id = c.id
      ORDER BY p.created_at DESC
    `);
    res.json(products || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all orders
router.get('/orders', async (req, res) => {
  try {
    const [orders] = await pool.execute(`
      SELECT o.*, u.email, u.firstname, u.lastname FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `);
    res.json(orders || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status
router.put('/orders/:id', async (req, res) => {
  try {
    const { status, tracking_number } = req.body;

    await pool.execute('UPDATE orders SET status = ?, tracking_number = ? WHERE id = ?',
      [status, tracking_number, req.params.id]);

    res.json({ message: 'Order updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all users
router.get('/users', async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, email, firstname, lastname, phone, role, is_active, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(users || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const [[{ totalRevenue }]] = await pool.execute('SELECT SUM(total) as totalRevenue FROM orders WHERE status = "delivered"');
    const [[{ totalOrders }]] = await pool.execute('SELECT COUNT(*) as totalOrders FROM orders');
    const [[{ totalUsers }]] = await pool.execute('SELECT COUNT(*) as totalUsers FROM users WHERE role = "user"');
    const [[{ totalProducts }]] = await pool.execute('SELECT COUNT(*) as totalProducts FROM products');

    res.json({
      totalRevenue: totalRevenue || 0,
      totalOrders: totalOrders || 0,
      totalUsers: totalUsers || 0,
      totalProducts: totalProducts || 0,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

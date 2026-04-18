const express = require('express');
const pool = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

// Get cart
router.get('/', async (req, res) => {
  try {
    const [cartItems] = await pool.execute(`
      SELECT c.*, p.name, p.slug, p.image, p.price
      FROM carts c
      JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
      ORDER BY c.created_at DESC
    `, [req.userId]);

    const total = (cartItems || []).reduce((sum, item) => sum + (item.price * item.quantity), 0);

    res.json({
      items: cartItems || [],
      total,
      itemCount: (cartItems || []).length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add to cart
router.post('/add', async (req, res) => {
  try {
    const { product_id, quantity } = req.body;

    if (!product_id || quantity < 1) {
      return res.status(400).json({ error: 'Invalid product or quantity' });
    }

    const [stock] = await pool.execute('SELECT stock FROM products WHERE id = ?', [product_id]);

    if (!stock || !stock.length || stock[0].stock < quantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    const [existing] = await pool.execute(
      'SELECT id, quantity FROM carts WHERE user_id = ? AND product_id = ?',
      [req.userId, product_id]
    );

    if (existing && existing.length) {
      const newQuantity = existing[0].quantity + quantity;
      if (newQuantity > stock[0].stock) {
        return res.status(400).json({ error: 'Insufficient stock' });
      }
      await pool.execute('UPDATE carts SET quantity = ? WHERE id = ?', [newQuantity, existing[0].id]);
    } else {
      await pool.execute(
        'INSERT INTO carts (user_id, product_id, quantity) VALUES (?, ?, ?)',
        [req.userId, product_id, quantity]
      );
    }

    res.json({ message: 'Item added to cart' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update cart item
router.put('/:cartId', async (req, res) => {
  try {
    const { quantity } = req.body;

    if (quantity < 1) {
      return res.status(400).json({ error: 'Quantity must be at least 1' });
    }

    await pool.execute('UPDATE carts SET quantity = ? WHERE id = ? AND user_id = ?',
      [quantity, req.params.cartId, req.userId]);

    res.json({ message: 'Cart updated' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove from cart
router.delete('/:cartId', async (req, res) => {
  try {
    await pool.execute('DELETE FROM carts WHERE id = ? AND user_id = ?',
      [req.params.cartId, req.userId]);

    res.json({ message: 'Item removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clear cart
router.delete('/', async (req, res) => {
  try {
    await pool.execute('DELETE FROM carts WHERE user_id = ?', [req.userId]);
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

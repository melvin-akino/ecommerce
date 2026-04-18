const express = require('express');
const pool = require('../db/connection');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.use(authenticateToken);

// Get profile
router.get('/', async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, email, firstname, lastname, phone, avatar, address, city, province, postal_code, created_at FROM users WHERE id = ?',
      [req.userId]
    );

    if (!users || !users.length) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get wishlist
router.get('/wishlist', async (req, res) => {
  try {
    const [items] = await pool.execute(`
      SELECT w.id, p.id as product_id, p.name, p.slug, p.image, p.price, p.rating
      FROM wishlists w
      JOIN products p ON w.product_id = p.id
      WHERE w.user_id = ?
      ORDER BY w.created_at DESC
    `, [req.userId]);

    res.json(items || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add to wishlist
router.post('/wishlist/:productId', async (req, res) => {
  try {
    const [existing] = await pool.execute(
      'SELECT id FROM wishlists WHERE user_id = ? AND product_id = ?',
      [req.userId, req.params.productId]
    );

    if (existing && existing.length) {
      return res.status(400).json({ error: 'Already in wishlist' });
    }

    await pool.execute('INSERT INTO wishlists (user_id, product_id) VALUES (?, ?)',
      [req.userId, req.params.productId]);

    res.json({ message: 'Added to wishlist' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove from wishlist
router.delete('/wishlist/:wishlistId', async (req, res) => {
  try {
    await pool.execute('DELETE FROM wishlists WHERE id = ? AND user_id = ?',
      [req.params.wishlistId, req.userId]);

    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

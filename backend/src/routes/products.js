const express = require('express');
const pool = require('../db/connection');

const router = express.Router();

// Get all products
router.get('/', async (req, res) => {
  try {
    const category = req.query.category || '';
    const search = req.query.search || '';
    const page = req.query.page || 1;
    const limit = 12;
    const offset = (page - 1) * limit;

    let query = 'SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.is_active = true';
    const params = [];

    if (category) {
      query += ' AND c.slug = ?';
      params.push(category);
    }

    if (search) {
      query += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push('%' + search + '%', '%' + search + '%');
    }

    query += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const [products] = await pool.execute(query, params);

    let countQuery = 'SELECT COUNT(*) as total FROM products p WHERE p.is_active = true';
    const countParams = [];

    if (category) {
      countQuery += ' AND p.category_id IN (SELECT id FROM categories WHERE slug = ?)';
      countParams.push(category);
    }

    if (search) {
      countQuery += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      countParams.push('%' + search + '%', '%' + search + '%');
    }

    const [[{ total }]] = await pool.execute(countQuery, countParams);

    res.json({
      products: products || [],
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const [products] = await pool.execute(
      'SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE p.id = ? AND p.is_active = true',
      [req.params.id]
    );

    if (!products || !products.length) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const product = products[0];

    const [images] = await pool.execute(
      'SELECT image, alt_text FROM product_images WHERE product_id = ?',
      [product.id]
    );
    product.images = images || [];

    const [reviews] = await pool.execute(
      'SELECT r.*, u.firstname, u.lastname FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.product_id = ? ORDER BY r.created_at DESC LIMIT 10',
      [product.id]
    );
    product.reviews = reviews || [];

    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get categories
router.get('/categories/list', async (req, res) => {
  try {
    const [categories] = await pool.execute(
      'SELECT id, name, slug, image FROM categories WHERE is_active = true ORDER BY display_order'
    );
    res.json(categories || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

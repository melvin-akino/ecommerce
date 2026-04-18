const router = require('express').Router();
const { body } = require('express-validator');
const { Category, Product } = require('../models');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validate, sanitizeBody } = require('../middleware/validate');
const { generateSlug } = require('../utils/helpers');

router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      where: { is_active: true, parent_id: null },
      include: [{ model: Category, as: 'subcategories', where: { is_active: true }, required: false }],
      order: [['sort_order', 'ASC'], ['name', 'ASC']],
    });
    res.json({ categories });
  } catch (e) { next(e); }
});

router.get('/:slug', async (req, res, next) => {
  try {
    const category = await Category.findOne({
      where: { slug: req.params.slug, is_active: true },
      include: [{ model: Category, as: 'subcategories', required: false }],
    });
    if (!category) return res.status(404).json({ error: 'Category not found' });
    res.json({ category });
  } catch (e) { next(e); }
});

router.post('/',
  authenticate, requireAdmin, sanitizeBody,
  [body('name').trim().notEmpty()],
  validate,
  async (req, res, next) => {
    try {
      const data = req.body;
      if (!data.slug) data.slug = generateSlug(data.name);
      const category = await Category.create(data);
      res.status(201).json({ category });
    } catch (e) { next(e); }
  }
);

router.put('/:id', authenticate, requireAdmin, sanitizeBody, async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ error: 'Not found' });
    await category.update(req.body);
    res.json({ category });
  } catch (e) { next(e); }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return res.status(404).json({ error: 'Not found' });
    await category.update({ is_active: false });
    res.json({ message: 'Category deactivated' });
  } catch (e) { next(e); }
});

module.exports = router;

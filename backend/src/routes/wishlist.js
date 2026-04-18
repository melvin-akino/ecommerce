const router = require('express').Router();
const { Wishlist, Product, ProductImage } = require('../models');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const items = await Wishlist.findAll({
      where: { user_id: req.user.id },
      include: [{
        model: Product, as: 'product',
        include: [{ model: ProductImage, as: 'images', where: { is_primary: true }, required: false, limit: 1 }],
      }],
      order: [['created_at', 'DESC']],
    });
    res.json({ items });
  } catch (e) { next(e); }
});

router.post('/:productId', async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const [item, created] = await Wishlist.findOrCreate({
      where: { user_id: req.user.id, product_id: req.params.productId },
    });
    res.status(created ? 201 : 200).json({ item, created });
  } catch (e) { next(e); }
});

router.delete('/:productId', async (req, res, next) => {
  try {
    await Wishlist.destroy({ where: { user_id: req.user.id, product_id: req.params.productId } });
    res.json({ message: 'Removed from wishlist' });
  } catch (e) { next(e); }
});

module.exports = router;

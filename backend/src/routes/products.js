const router = require('express').Router();
const { body } = require('express-validator');
const productController = require('../controllers/productController');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { validate, sanitizeBody } = require('../middleware/validate');
const upload = require('../middleware/upload');

router.get('/', productController.getProducts);
router.get('/featured', productController.getFeaturedProducts);
router.get('/:slug', productController.getProduct);

router.post('/',
  authenticate, requireAdmin, sanitizeBody,
  [
    body('name').trim().notEmpty().isLength({ max: 255 }),
    body('price').isFloat({ min: 0 }),
    body('category_id').isUUID(),
    body('stock_quantity').isInt({ min: 0 }),
  ],
  validate,
  productController.createProduct
);

router.put('/:id', authenticate, requireAdmin, sanitizeBody, validate, productController.updateProduct);
router.delete('/:id', authenticate, requireAdmin, productController.deleteProduct);

router.post('/:id/images',
  authenticate, requireAdmin,
  upload.single('image'),
  productController.uploadProductImage
);

module.exports = router;

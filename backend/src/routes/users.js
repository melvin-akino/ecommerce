const router = require('express').Router();
const { body } = require('express-validator');
const { User, Address, Order } = require('../models');
const { authenticate } = require('../middleware/auth');
const { validate, sanitizeBody } = require('../middleware/validate');
const upload = require('../middleware/upload');

router.use(authenticate);

router.get('/profile', (req, res) => res.json({ user: req.user.toJSON() }));

router.put('/profile',
  sanitizeBody,
  [
    body('first_name').optional().trim().notEmpty().isLength({ max: 100 }),
    body('last_name').optional().trim().notEmpty().isLength({ max: 100 }),
    body('phone').optional().isMobilePhone('fil-PH'),
    body('preferred_language').optional().isIn(['en', 'fil']),
  ],
  validate,
  async (req, res, next) => {
    try {
      const allowed = ['first_name', 'last_name', 'phone', 'preferred_language'];
      const updates = Object.keys(req.body)
        .filter((k) => allowed.includes(k))
        .reduce((acc, k) => { acc[k] = req.body[k]; return acc; }, {});
      await req.user.update(updates);
      res.json({ user: req.user.toJSON() });
    } catch (e) { next(e); }
  }
);

router.put('/password',
  [
    body('current_password').notEmpty(),
    body('new_password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { current_password, new_password } = req.body;
      const valid = await req.user.comparePassword(current_password);
      if (!valid) return res.status(400).json({ error: 'Current password is incorrect' });
      await req.user.update({ password: new_password });
      res.json({ message: 'Password updated successfully' });
    } catch (e) { next(e); }
  }
);

router.post('/avatar', upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    await req.user.update({ avatar: `/uploads/${req.file.filename}` });
    res.json({ avatar: req.user.avatar });
  } catch (e) { next(e); }
});

// Addresses
router.get('/addresses', async (req, res, next) => {
  try {
    const addresses = await Address.findAll({ where: { user_id: req.user.id } });
    res.json({ addresses });
  } catch (e) { next(e); }
});

router.post('/addresses',
  sanitizeBody,
  [
    body('first_name').notEmpty(), body('last_name').notEmpty(),
    body('phone').notEmpty(), body('address_line1').notEmpty(),
    body('barangay').notEmpty(), body('city').notEmpty(),
    body('province').notEmpty(), body('postal_code').notEmpty(),
  ],
  validate,
  async (req, res, next) => {
    try {
      if (req.body.is_default) {
        await Address.update({ is_default: false }, { where: { user_id: req.user.id } });
      }
      const address = await Address.create({ ...req.body, user_id: req.user.id });
      res.status(201).json({ address });
    } catch (e) { next(e); }
  }
);

router.put('/addresses/:id', sanitizeBody, async (req, res, next) => {
  try {
    const address = await Address.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!address) return res.status(404).json({ error: 'Address not found' });
    if (req.body.is_default) {
      await Address.update({ is_default: false }, { where: { user_id: req.user.id } });
    }
    await address.update(req.body);
    res.json({ address });
  } catch (e) { next(e); }
});

router.delete('/addresses/:id', async (req, res, next) => {
  try {
    const address = await Address.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!address) return res.status(404).json({ error: 'Address not found' });
    await address.destroy();
    res.json({ message: 'Address deleted' });
  } catch (e) { next(e); }
});

module.exports = router;

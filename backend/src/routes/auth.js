const router = require('express').Router();
const passport = require('passport');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate, sanitizeBody } = require('../middleware/validate');

router.post('/register',
  sanitizeBody,
  [
    body('first_name').trim().notEmpty().isLength({ max: 100 }),
    body('last_name').trim().notEmpty().isLength({ max: 100 }),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
    body('phone').optional().isMobilePhone('fil-PH'),
  ],
  validate,
  authController.register
);

router.post('/login',
  sanitizeBody,
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
  ],
  validate,
  authController.login
);

router.post('/logout', authController.logout);
router.post('/refresh', authController.refreshToken);
router.get('/verify/:token', authController.verifyEmail);

router.post('/forgot-password',
  [body('email').isEmail().normalizeEmail()],
  validate,
  authController.forgotPassword
);

router.post('/reset-password/:token',
  [body('password').isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)],
  validate,
  authController.resetPassword
);

router.get('/me', authenticate, authController.me);

// OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
router.get('/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth/login?error=oauth` }),
  authController.googleCallback
);

router.get('/facebook', passport.authenticate('facebook', { scope: ['email'], session: false }));
router.get('/facebook/callback',
  passport.authenticate('facebook', { session: false, failureRedirect: `${process.env.FRONTEND_URL}/auth/login?error=oauth` }),
  authController.facebookCallback
);

module.exports = router;

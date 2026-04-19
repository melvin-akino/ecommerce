const express = require('express');
const multer = require('multer');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { getSettings, updateSettings, uploadLogo } = require('../controllers/settingsController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Public — used by frontend on every load
router.get('/', getSettings);

// Admin only
router.put('/', authenticate, requireAdmin, updateSettings);
router.post('/logo', authenticate, requireAdmin, upload.single('logo'), uploadLogo);

module.exports = router;

const router = require('express').Router();
const upload = require('../middleware/upload');
const { authenticate, requireAdmin } = require('../middleware/auth');
const path = require('path');

router.post('/image',
  authenticate, requireAdmin,
  upload.single('image'),
  (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    res.json({ url: `/uploads/${req.file.filename}`, filename: req.file.filename });
  }
);

router.post('/images',
  authenticate, requireAdmin,
  upload.array('images', 10),
  (req, res) => {
    if (!req.files?.length) return res.status(400).json({ error: 'No files uploaded' });
    res.json({ urls: req.files.map((f) => ({ url: `/uploads/${f.filename}`, filename: f.filename })) });
  }
);

module.exports = router;

const { SiteSetting } = require('../models');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');

const DEFAULTS = {
  company_name: 'Your Store PH',
  company_tagline: 'Your trusted electronics store in the Philippines',
  contact_email: 'support@yourstore.ph',
  contact_phone: '+63 917 000 0000',
  contact_address: 'Manila, Philippines',
  about_us: 'We are a trusted Philippine electronics retailer offering the latest gadgets, lighting solutions, and accessories at competitive prices. Serving customers nationwide with fast delivery and excellent after-sales support.',
  logo_url: '',
  theme: 'ocean',
  social_facebook: '',
  social_instagram: '',
  social_twitter: '',
};

async function ensureDefaults() {
  const existing = await SiteSetting.findAll();
  const existingKeys = new Set(existing.map((s) => s.key));
  const missing = Object.entries(DEFAULTS).filter(([k]) => !existingKeys.has(k));
  if (missing.length) {
    await SiteSetting.bulkCreate(missing.map(([key, value]) => ({ key, value })));
  }
}

exports.getSettings = async (req, res) => {
  try {
    await ensureDefaults();
    const rows = await SiteSetting.findAll();
    const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load settings' });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const allowed = Object.keys(DEFAULTS).filter((k) => k !== 'logo_url');
    for (const key of allowed) {
      if (key in req.body) {
        await SiteSetting.upsert({ key, value: String(req.body[key] ?? '') });
      }
    }
    const rows = await SiteSetting.findAll();
    const settings = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save settings' });
  }
};

exports.uploadLogo = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const dir = path.join(__dirname, '../../uploads/logos');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const filename = `logo-${uuidv4()}.webp`;
    const dest = path.join(dir, filename);

    await sharp(req.file.buffer)
      .resize(400, 120, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 90 })
      .toFile(dest);

    const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 5000}`;
    const logoUrl = `${baseUrl}/uploads/logos/${filename}`;

    await SiteSetting.upsert({ key: 'logo_url', value: logoUrl });
    res.json({ logo_url: logoUrl });
  } catch (err) {
    res.status(500).json({ error: 'Logo upload failed' });
  }
};

const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const uploadDir = process.env.UPLOAD_PATH || './uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error('Only JPEG, PNG, and WebP images are allowed'), false);
};

const multerUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024 },
});

const processImage = (req, res, next) => {
  if (!req.file && !req.files) return next();

  const processFile = async (file) => {
    const filename = `${uuidv4()}.webp`;
    const filepath = path.join(uploadDir, filename);
    await sharp(file.buffer).resize(1200, 1200, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 85 }).toFile(filepath);
    file.filename = filename;
    file.path = filepath;
  };

  const files = req.files || (req.file ? [req.file] : []);
  Promise.all(files.map(processFile)).then(() => next()).catch(next);
};

const upload = {
  single: (field) => [multerUpload.single(field), processImage],
  array: (field, max) => [multerUpload.array(field, max), processImage],
};

// Flatten middleware arrays
module.exports = new Proxy(upload, {
  get(target, prop) {
    const result = target[prop];
    if (typeof result === 'function') {
      return (...args) => {
        const middlewares = result(...args);
        return (req, res, next) => {
          const run = (i) => i < middlewares.length ? middlewares[i](req, res, () => run(i + 1)) : next();
          run(0);
        };
      };
    }
    return result;
  },
});

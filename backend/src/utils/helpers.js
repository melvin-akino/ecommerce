const slugify = require('slugify');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

const generateSlug = (text, suffix = '') => {
  const base = slugify(text, { lower: true, strict: true });
  return suffix ? `${base}-${suffix}` : base;
};

const generateOrderNumber = () => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
};

const generateSKU = (prefix = 'PRD') => {
  return `${prefix}-${uuidv4().slice(0, 8).toUpperCase()}`;
};

const generateToken = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

const formatCurrency = (amount, locale = 'fil-PH', currency = 'PHP') => {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
};

const paginate = (page = 1, limit = 20) => {
  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const offset = (pageNum - 1) * limitNum;
  return { limit: limitNum, offset, page: pageNum };
};

const paginateMeta = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    total_pages: totalPages,
    has_next: page < totalPages,
    has_prev: page > 1,
  };
};

module.exports = {
  generateSlug,
  generateOrderNumber,
  generateSKU,
  generateToken,
  formatCurrency,
  paginate,
  paginateMeta,
};

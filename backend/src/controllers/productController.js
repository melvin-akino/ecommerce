const { Product, Category, ProductImage, ProductVariant, Review, User } = require('../models');
const { paginate, paginateMeta, generateSlug, generateSKU } = require('../utils/helpers');
const { Op, fn, col, literal } = require('sequelize');

exports.getProducts = async (req, res, next) => {
  try {
    const {
      page, limit, category, search, min_price, max_price,
      sort = 'created_at', order = 'DESC', featured, brand,
    } = req.query;

    const { limit: lim, offset, page: pg } = paginate(page, limit);
    const where = { is_active: true };
    const include = [
      { model: Category, as: 'category', attributes: ['id', 'name', 'name_fil', 'slug'] },
      { model: ProductImage, as: 'images', where: { is_primary: true }, required: false, limit: 1 },
    ];

    if (category) {
      const cat = await Category.findOne({ where: { slug: category } });
      if (cat) {
        const subCats = await Category.findAll({ where: { parent_id: cat.id } });
        const catIds = [cat.id, ...subCats.map((c) => c.id)];
        where.category_id = { [Op.in]: catIds };
      }
    }

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { name_fil: { [Op.like]: `%${search}%` } },
        { brand: { [Op.like]: `%${search}%` } },
        { tags: { [Op.like]: `%${search}%` } },
      ];
    }

    if (min_price) where.price = { ...where.price, [Op.gte]: parseFloat(min_price) };
    if (max_price) where.price = { ...where.price, [Op.lte]: parseFloat(max_price) };
    if (featured === 'true') where.is_featured = true;
    if (brand) where.brand = brand;

    const sortField = ['price', 'name', 'created_at', 'rating_average', 'sold_count'].includes(sort)
      ? sort : 'created_at';
    const sortOrder = ['ASC', 'DESC'].includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

    const { count, rows } = await Product.findAndCountAll({
      where,
      include,
      limit: lim,
      offset,
      order: [[sortField, sortOrder]],
      distinct: true,
    });

    res.json({
      products: rows,
      meta: paginateMeta(count, pg, lim),
    });
  } catch (error) {
    next(error);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const product = await Product.findOne({
      where: { slug, is_active: true },
      include: [
        { model: Category, as: 'category' },
        { model: ProductImage, as: 'images', order: [['sort_order', 'ASC']] },
        { model: ProductVariant, as: 'variants', where: { is_active: true }, required: false },
        {
          model: Review, as: 'reviews',
          where: { is_approved: true }, required: false, limit: 10,
          include: [{ model: User, as: 'user', attributes: ['id', 'first_name', 'last_name', 'avatar'] }],
        },
      ],
    });

    if (!product) return res.status(404).json({ error: 'Product not found' });

    await product.increment('view_count');
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

exports.getFeaturedProducts = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      where: { is_active: true, is_featured: true },
      include: [
        { model: ProductImage, as: 'images', where: { is_primary: true }, required: false, limit: 1 },
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
      ],
      limit: 12,
      order: [['sold_count', 'DESC']],
    });
    res.json({ products });
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const data = req.body;
    if (!data.sku) data.sku = generateSKU();
    if (!data.slug) {
      data.slug = generateSlug(data.name, Date.now().toString(36));
    }

    const product = await Product.create(data);
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    await product.update(req.body);
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    await product.update({ is_active: false });
    res.json({ message: 'Product deactivated' });
  } catch (error) {
    next(error);
  }
};

exports.uploadProductImage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { is_primary = false, alt_text } = req.body;

    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });

    const url = `/uploads/${req.file.filename}`;

    if (is_primary) {
      await ProductImage.update({ is_primary: false }, { where: { product_id: id } });
    }

    const image = await ProductImage.create({ product_id: id, url, alt_text, is_primary });
    res.status(201).json({ image });
  } catch (error) {
    next(error);
  }
};

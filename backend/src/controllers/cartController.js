const { Cart, CartItem, Product, ProductVariant, ProductImage, Coupon } = require('../models');
const { Op } = require('sequelize');

const getOrCreateCart = async (userId, sessionId) => {
  if (userId) {
    let cart = await Cart.findOne({ where: { user_id: userId } });
    if (!cart) cart = await Cart.create({ user_id: userId });
    return cart;
  }
  if (sessionId) {
    let cart = await Cart.findOne({ where: { session_id: sessionId } });
    if (!cart) cart = await Cart.create({ session_id: sessionId });
    return cart;
  }
  return Cart.create({});
};

const buildCartResponse = async (cart) => {
  const items = await CartItem.findAll({
    where: { cart_id: cart.id },
    include: [
      {
        model: Product,
        as: 'product',
        include: [{ model: ProductImage, as: 'images', where: { is_primary: true }, required: false, limit: 1 }],
      },
      { model: ProductVariant, as: 'variant', required: false },
    ],
  });

  const subtotal = items.reduce((sum, item) => {
    const price = parseFloat(item.product.price) + (item.variant ? parseFloat(item.variant.price_modifier) : 0);
    return sum + price * item.quantity;
  }, 0);

  return { id: cart.id, items, subtotal: parseFloat(subtotal.toFixed(2)), coupon_code: cart.coupon_code };
};

exports.getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user?.id, req.session?.id);
    res.json(await buildCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

exports.addItem = async (req, res, next) => {
  try {
    const { product_id, variant_id, quantity = 1 } = req.body;

    const product = await Product.findOne({ where: { id: product_id, is_active: true } });
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const availableStock = variant_id
      ? (await ProductVariant.findByPk(variant_id))?.stock_quantity ?? 0
      : product.stock_quantity;

    if (availableStock < quantity) return res.status(400).json({ error: 'Insufficient stock' });

    const cart = await getOrCreateCart(req.user?.id, req.session?.id);

    const existingItem = await CartItem.findOne({
      where: { cart_id: cart.id, product_id, variant_id: variant_id || null },
    });

    if (existingItem) {
      const newQty = existingItem.quantity + parseInt(quantity);
      if (availableStock < newQty) return res.status(400).json({ error: 'Insufficient stock' });
      await existingItem.update({ quantity: newQty });
    } else {
      await CartItem.create({ cart_id: cart.id, product_id, variant_id, quantity: parseInt(quantity) });
    }

    res.json(await buildCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

exports.updateItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    const cart = await getOrCreateCart(req.user?.id, req.session?.id);
    const item = await CartItem.findOne({ where: { id: itemId, cart_id: cart.id } });
    if (!item) return res.status(404).json({ error: 'Cart item not found' });

    if (quantity <= 0) {
      await item.destroy();
    } else {
      await item.update({ quantity: parseInt(quantity) });
    }

    res.json(await buildCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

exports.removeItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const cart = await getOrCreateCart(req.user?.id, req.session?.id);
    const item = await CartItem.findOne({ where: { id: itemId, cart_id: cart.id } });
    if (!item) return res.status(404).json({ error: 'Cart item not found' });

    await item.destroy();
    res.json(await buildCartResponse(cart));
  } catch (error) {
    next(error);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user?.id, req.session?.id);
    await CartItem.destroy({ where: { cart_id: cart.id } });
    res.json({ message: 'Cart cleared', items: [], subtotal: 0 });
  } catch (error) {
    next(error);
  }
};

exports.applyCoupon = async (req, res, next) => {
  try {
    const { code } = req.body;
    const cart = await getOrCreateCart(req.user?.id, req.session?.id);

    const coupon = await Coupon.findOne({
      where: {
        code: code.toUpperCase(),
        is_active: true,
        [Op.or]: [{ expires_at: null }, { expires_at: { [Op.gt]: new Date() } }],
        [Op.or]: [{ usage_limit: null }, { usage_limit: { [Op.gt]: col('usage_count') } }],
      },
    });

    if (!coupon) return res.status(400).json({ error: 'Invalid or expired coupon code' });

    await cart.update({ coupon_code: coupon.code });
    const cartData = await buildCartResponse(cart);

    let discount = 0;
    if (coupon.type === 'percentage') {
      discount = (cartData.subtotal * parseFloat(coupon.value)) / 100;
      if (coupon.max_discount_amount) discount = Math.min(discount, parseFloat(coupon.max_discount_amount));
    } else {
      discount = parseFloat(coupon.value);
    }

    res.json({ ...cartData, discount, coupon });
  } catch (error) {
    next(error);
  }
};

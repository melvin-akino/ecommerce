const { Order, OrderItem, Product, ProductVariant, Cart, CartItem, Coupon, User } = require('../models');
const { generateOrderNumber } = require('../utils/helpers');
const { paginate, paginateMeta } = require('../utils/helpers');
const emailService = require('../services/emailService');
const { Op } = require('sequelize');

exports.createOrder = async (req, res, next) => {
  const t = await Order.sequelize.transaction();
  try {
    const { payment_method, shipping_address, billing_address, notes, coupon_code } = req.body;

    const cart = await Cart.findOne({
      where: { user_id: req.user.id },
      include: [{
        model: CartItem,
        as: 'items',
        include: [
          { model: Product, as: 'product' },
          { model: ProductVariant, as: 'variant', required: false },
        ],
      }],
    });

    if (!cart || !cart.items.length) return res.status(400).json({ error: 'Cart is empty' });

    let subtotal = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const price = parseFloat(item.product.price) + (item.variant ? parseFloat(item.variant.price_modifier) : 0);
      const availableStock = item.variant ? item.variant.stock_quantity : item.product.stock_quantity;

      if (availableStock < item.quantity) {
        await t.rollback();
        return res.status(400).json({ error: `Insufficient stock for ${item.product.name}` });
      }

      subtotal += price * item.quantity;
      orderItems.push({
        product_id: item.product_id,
        variant_id: item.variant_id,
        product_name: item.product.name,
        product_sku: item.variant?.sku || item.product.sku,
        variant_name: item.variant?.name || null,
        quantity: item.quantity,
        unit_price: price,
        total_price: price * item.quantity,
        product_snapshot: { name: item.product.name, price, sku: item.product.sku },
      });
    }

    let discount = 0;
    if (coupon_code) {
      const coupon = await Coupon.findOne({ where: { code: coupon_code.toUpperCase(), is_active: true } });
      if (coupon) {
        if (coupon.type === 'percentage') {
          discount = (subtotal * parseFloat(coupon.value)) / 100;
          if (coupon.max_discount_amount) discount = Math.min(discount, parseFloat(coupon.max_discount_amount));
        } else {
          discount = parseFloat(coupon.value);
        }
        await coupon.increment('usage_count', { transaction: t });
      }
    }

    const shipping_fee = calculateShippingFee(shipping_address.province);
    const tax_amount = subtotal * 0.12; // 12% VAT
    const total_amount = subtotal + shipping_fee + tax_amount - discount;

    const order = await Order.create({
      order_number: generateOrderNumber(),
      user_id: req.user.id,
      payment_method,
      subtotal,
      shipping_fee,
      tax_amount,
      discount_amount: discount,
      total_amount,
      coupon_code,
      shipping_address,
      billing_address: billing_address || shipping_address,
      notes,
    }, { transaction: t });

    await OrderItem.bulkCreate(
      orderItems.map((item) => ({ ...item, order_id: order.id })),
      { transaction: t }
    );

    // Deduct stock
    for (const item of cart.items) {
      if (item.variant_id) {
        await ProductVariant.decrement('stock_quantity', {
          by: item.quantity,
          where: { id: item.variant_id },
          transaction: t,
        });
      } else {
        await Product.decrement('stock_quantity', {
          by: item.quantity,
          where: { id: item.product_id },
          transaction: t,
        });
      }
      await Product.increment('sold_count', { by: item.quantity, where: { id: item.product_id }, transaction: t });
    }

    // Clear cart
    await CartItem.destroy({ where: { cart_id: cart.id }, transaction: t });

    await t.commit();

    await emailService.sendOrderConfirmation(req.user, order, orderItems);

    res.status(201).json({ order: await Order.findByPk(order.id, { include: [{ model: OrderItem, as: 'items' }] }) });
  } catch (error) {
    await t.rollback();
    next(error);
  }
};

exports.getOrders = async (req, res, next) => {
  try {
    const { page, limit, status } = req.query;
    const { limit: lim, offset, page: pg } = paginate(page, limit);
    const where = { user_id: req.user.id };
    if (status) where.status = status;

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [{ model: OrderItem, as: 'items' }],
      limit: lim,
      offset,
      order: [['created_at', 'DESC']],
    });

    res.json({ orders: rows, meta: paginateMeta(count, pg, lim) });
  } catch (error) {
    next(error);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, user_id: req.user.id },
      include: [{ model: OrderItem, as: 'items' }],
    });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ order });
  } catch (error) {
    next(error);
  }
};

exports.cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findOne({ where: { id: req.params.id, user_id: req.user.id } });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ error: 'Order cannot be cancelled at this stage' });
    }
    await order.update({ status: 'cancelled' });
    res.json({ order });
  } catch (error) {
    next(error);
  }
};

// Admin: get all orders
exports.adminGetOrders = async (req, res, next) => {
  try {
    const { page, limit, status, payment_status, search } = req.query;
    const { limit: lim, offset, page: pg } = paginate(page, limit);
    const where = {};
    if (status) where.status = status;
    if (payment_status) where.payment_status = payment_status;
    if (search) where.order_number = { [Op.like]: `%${search}%` };

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        { model: OrderItem, as: 'items' },
        { model: User, as: 'user', attributes: ['id', 'first_name', 'last_name', 'email'] },
      ],
      limit: lim,
      offset,
      order: [['created_at', 'DESC']],
    });

    res.json({ orders: rows, meta: paginateMeta(count, pg, lim) });
  } catch (error) {
    next(error);
  }
};

exports.adminUpdateOrder = async (req, res, next) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    await order.update(req.body);

    if (req.body.status === 'shipped' && req.body.tracking_number) {
      const user = await User.findByPk(order.user_id);
      if (user) await emailService.sendShippingNotification(user, order, req.body.tracking_number);
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

function calculateShippingFee(province) {
  const luzon = ['Metro Manila', 'Bulacan', 'Cavite', 'Laguna', 'Rizal', 'Batangas', 'Pampanga', 'Bataan'];
  if (luzon.includes(province)) return 80;
  const visayas = ['Cebu', 'Iloilo', 'Bacolod', 'Tacloban', 'Ormoc'];
  if (visayas.some((v) => province.includes(v))) return 150;
  return 200; // Mindanao + remote islands
}

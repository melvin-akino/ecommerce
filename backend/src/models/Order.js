const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  order_number: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  user_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
  status: {
    type: DataTypes.ENUM('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'),
    defaultValue: 'pending',
  },
  payment_status: {
    type: DataTypes.ENUM('pending', 'paid', 'failed', 'refunded', 'partially_refunded'),
    defaultValue: 'pending',
  },
  payment_method: {
    type: DataTypes.ENUM('gcash', 'maya', 'dragonpay', 'paypal', 'cod', 'credit_card'),
    allowNull: false,
  },
  payment_reference: { type: DataTypes.STRING(255), allowNull: true },
  payment_data: { type: DataTypes.JSON, allowNull: true },
  subtotal: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  shipping_fee: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  tax_amount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  discount_amount: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  total_amount: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  coupon_code: { type: DataTypes.STRING(50), allowNull: true },
  shipping_address: { type: DataTypes.JSON, allowNull: false },
  billing_address: { type: DataTypes.JSON, allowNull: true },
  shipping_courier: { type: DataTypes.ENUM('lbc', 'jnt', 'ninjavan', 'other'), allowNull: true },
  tracking_number: { type: DataTypes.STRING(100), allowNull: true },
  shipped_at: { type: DataTypes.DATE, allowNull: true },
  delivered_at: { type: DataTypes.DATE, allowNull: true },
  notes: { type: DataTypes.TEXT, allowNull: true },
  admin_notes: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'orders' });

module.exports = Order;

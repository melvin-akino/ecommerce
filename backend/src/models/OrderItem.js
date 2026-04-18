const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OrderItem = sequelize.define('OrderItem', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  order_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'orders', key: 'id' } },
  product_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'products', key: 'id' } },
  variant_id: { type: DataTypes.UUID, allowNull: true, references: { model: 'product_variants', key: 'id' } },
  product_name: { type: DataTypes.STRING(255), allowNull: false },
  product_sku: { type: DataTypes.STRING(100), allowNull: false },
  variant_name: { type: DataTypes.STRING(100), allowNull: true },
  quantity: { type: DataTypes.INTEGER, allowNull: false },
  unit_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  total_price: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
  product_snapshot: { type: DataTypes.JSON, allowNull: true },
}, { tableName: 'order_items' });

module.exports = OrderItem;

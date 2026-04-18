const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProductVariant = sequelize.define('ProductVariant', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  product_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'products', key: 'id' } },
  name: { type: DataTypes.STRING(100), allowNull: false, comment: 'e.g. Size: L, Color: Red' },
  sku: { type: DataTypes.STRING(100), allowNull: false },
  price_modifier: { type: DataTypes.DECIMAL(10, 2), defaultValue: 0 },
  stock_quantity: { type: DataTypes.INTEGER, defaultValue: 0 },
  attributes: { type: DataTypes.JSON, allowNull: true, comment: '{ size: "L", color: "Red" }' },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { tableName: 'product_variants' });

module.exports = ProductVariant;

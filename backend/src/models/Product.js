const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(255), allowNull: false },
  name_fil: { type: DataTypes.STRING(255), allowNull: true },
  slug: { type: DataTypes.STRING(280), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  description_fil: { type: DataTypes.TEXT, allowNull: true },
  short_description: { type: DataTypes.STRING(500), allowNull: true },
  sku: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  original_price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
  category_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'categories', key: 'id' } },
  stock_quantity: { type: DataTypes.INTEGER, defaultValue: 0 },
  low_stock_threshold: { type: DataTypes.INTEGER, defaultValue: 5 },
  weight: { type: DataTypes.DECIMAL(8, 2), allowNull: true, comment: 'Weight in kg' },
  dimensions: { type: DataTypes.JSON, allowNull: true, comment: '{ length, width, height } in cm' },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  is_featured: { type: DataTypes.BOOLEAN, defaultValue: false },
  is_digital: { type: DataTypes.BOOLEAN, defaultValue: false },
  tags: { type: DataTypes.JSON, allowNull: true },
  brand: { type: DataTypes.STRING(100), allowNull: true },
  rating_average: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0 },
  rating_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  sold_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  view_count: { type: DataTypes.INTEGER, defaultValue: 0 },
  meta_title: { type: DataTypes.STRING(200), allowNull: true },
  meta_description: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'products' });

module.exports = Product;

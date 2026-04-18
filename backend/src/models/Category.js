const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Category = sequelize.define('Category', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  name_fil: { type: DataTypes.STRING(100), allowNull: true },
  slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT, allowNull: true },
  description_fil: { type: DataTypes.TEXT, allowNull: true },
  image: { type: DataTypes.STRING(500), allowNull: true },
  parent_id: { type: DataTypes.UUID, allowNull: true, references: { model: 'categories', key: 'id' } },
  is_active: { type: DataTypes.BOOLEAN, defaultValue: true },
  sort_order: { type: DataTypes.INTEGER, defaultValue: 0 },
  meta_title: { type: DataTypes.STRING(200), allowNull: true },
  meta_description: { type: DataTypes.TEXT, allowNull: true },
}, { tableName: 'categories' });

module.exports = Category;

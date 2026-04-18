const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Wishlist = sequelize.define('Wishlist', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
  product_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'products', key: 'id' } },
}, { tableName: 'wishlists' });

module.exports = Wishlist;

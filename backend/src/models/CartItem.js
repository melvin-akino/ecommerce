const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CartItem = sequelize.define('CartItem', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  cart_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'carts', key: 'id' } },
  product_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'products', key: 'id' } },
  variant_id: { type: DataTypes.UUID, allowNull: true, references: { model: 'product_variants', key: 'id' } },
  quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
}, { tableName: 'cart_items' });

module.exports = CartItem;

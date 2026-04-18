const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Cart = sequelize.define('Cart', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.UUID, allowNull: true, references: { model: 'users', key: 'id' } },
  session_id: { type: DataTypes.STRING(255), allowNull: true },
  coupon_code: { type: DataTypes.STRING(50), allowNull: true },
  expires_at: { type: DataTypes.DATE, allowNull: true },
}, { tableName: 'carts' });

module.exports = Cart;

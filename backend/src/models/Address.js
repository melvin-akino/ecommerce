const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Address = sequelize.define('Address', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
  label: { type: DataTypes.STRING(50), allowNull: true, comment: 'Home, Office, etc.' },
  first_name: { type: DataTypes.STRING(100), allowNull: false },
  last_name: { type: DataTypes.STRING(100), allowNull: false },
  phone: { type: DataTypes.STRING(20), allowNull: false },
  address_line1: { type: DataTypes.STRING(255), allowNull: false },
  address_line2: { type: DataTypes.STRING(255), allowNull: true },
  barangay: { type: DataTypes.STRING(100), allowNull: false },
  city: { type: DataTypes.STRING(100), allowNull: false },
  province: { type: DataTypes.STRING(100), allowNull: false },
  region: { type: DataTypes.STRING(100), allowNull: true },
  postal_code: { type: DataTypes.STRING(10), allowNull: false },
  country: { type: DataTypes.STRING(50), defaultValue: 'Philippines' },
  is_default: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { tableName: 'addresses' });

module.exports = Address;

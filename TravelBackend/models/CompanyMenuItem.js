const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

module.exports = sequelize.define('CompanyMenuItem', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  menuKey: { type: DataTypes.STRING(40), allowNull: false, defaultValue: 'company' },
  label: { type: DataTypes.STRING(100), allowNull: false },
  labelNp: { type: DataTypes.STRING(150), allowNull: false, defaultValue: '' },
  description: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
  descriptionNp: { type: DataTypes.STRING(255), allowNull: false, defaultValue: '' },
  href: { type: DataTypes.STRING(255), allowNull: false },
  sortOrder: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
}, { tableName: 'company_menu_items', timestamps: true });

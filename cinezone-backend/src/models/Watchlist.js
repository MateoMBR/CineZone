const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Watchlist = sequelize.define('Watchlist', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  filmId: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('a_voir', 'vu', 'abandonne'), defaultValue: 'a_voir' }
}, {
  indexes: [{ unique: true, fields: ['userId', 'filmId'] }]
});

module.exports = Watchlist;

const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Rating = sequelize.define('Rating', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  userId: { type: DataTypes.INTEGER, allowNull: false },
  filmId: { type: DataTypes.INTEGER, allowNull: false },
  score: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1, max: 10 } },
  comment: { type: DataTypes.TEXT }
}, {
  indexes: [{ unique: true, fields: ['userId', 'filmId'] }]
});

module.exports = Rating;

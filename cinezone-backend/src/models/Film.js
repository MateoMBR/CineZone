const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Film = sequelize.define('Film', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT },
  category: { type: DataTypes.STRING },
  rating: { type: DataTypes.FLOAT },
  year: { type: DataTypes.INTEGER },
  posterUrl: { type: DataTypes.STRING(500) },
  tmdbId: { type: DataTypes.INTEGER, unique: true }
});

module.exports = Film;

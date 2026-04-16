const sequelize = require('../config/db');
const User = require('./User');
const Film = require('./Film');
const Favorite = require('./Favorite');
const Watchlist = require('./Watchlist');
const Rating = require('./Rating');
const History = require('./History');

User.hasMany(Favorite, { foreignKey: 'userId' });
Favorite.belongsTo(User, { foreignKey: 'userId' });
Film.hasMany(Favorite, { foreignKey: 'filmId' });
Favorite.belongsTo(Film, { foreignKey: 'filmId' });

User.hasMany(Watchlist, { foreignKey: 'userId' });
Watchlist.belongsTo(User, { foreignKey: 'userId' });
Film.hasMany(Watchlist, { foreignKey: 'filmId' });
Watchlist.belongsTo(Film, { foreignKey: 'filmId' });

User.hasMany(Rating, { foreignKey: 'userId' });
Rating.belongsTo(User, { foreignKey: 'userId' });
Film.hasMany(Rating, { foreignKey: 'filmId' });
Rating.belongsTo(Film, { foreignKey: 'filmId' });

User.hasMany(History, { foreignKey: 'userId' });
History.belongsTo(User, { foreignKey: 'userId' });
Film.hasMany(History, { foreignKey: 'filmId' });
History.belongsTo(Film, { foreignKey: 'filmId' });

module.exports = { sequelize, User, Film, Favorite, Watchlist, Rating, History };

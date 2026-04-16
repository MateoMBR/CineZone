const logger = require('../utils/logger')
const { Favorite, Watchlist, Rating, History, Film } = require('../models')

exports.getFavorites = async (req, res) => {
  try {
    const favs = await Favorite.findAll({ where: { userId: req.user.id }, include: Film })
    res.json(favs.map(f => f.Film))
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.addFavorite = async (req, res) => {
  try {
    const [fav, created] = await Favorite.findOrCreate({
      where: { userId: req.user.id, filmId: req.params.filmId }
    })
    res.status(created ? 201 : 200).json(fav)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.removeFavorite = async (req, res) => {
  try {
    await Favorite.destroy({ where: { userId: req.user.id, filmId: req.params.filmId } })
    res.status(204).end()
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.getWatchlist = async (req, res) => {
  try {
    const watchlist = await Watchlist.findAll({ where: { userId: req.user.id }, include: Film })
    res.json(watchlist)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.addWatchlist = async (req, res) => {
  try {
    const [item, created] = await Watchlist.findOrCreate({
      where: { userId: req.user.id, filmId: req.params.filmId },
      defaults: { status: 'a_voir' }
    })
    res.status(created ? 201 : 200).json(item)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.updateWatchlist = async (req, res) => {
  try {
    const item = await Watchlist.findOne({ where: { userId: req.user.id, filmId: req.params.filmId } })
    if (!item) return res.status(404).json({ message: 'Film pas dans la watchlist' })
    item.status = req.body.status
    await item.save()
    res.json(item)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.removeWatchlist = async (req, res) => {
  try {
    await Watchlist.destroy({ where: { userId: req.user.id, filmId: req.params.filmId } })
    res.status(204).end()
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.getRatings = async (req, res) => {
  try {
    const notes = await Rating.findAll({ where: { userId: req.user.id }, include: Film })
    res.json(notes)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.upsertRating = async (req, res) => {
  try {
    const { score, comment } = req.body
    const [note, created] = await Rating.findOrCreate({
      where: { userId: req.user.id, filmId: req.params.filmId },
      defaults: { score, comment }
    })
    if (!created) {
      note.score = score
      note.comment = comment
      await note.save()
    }
    res.status(created ? 201 : 200).json(note)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.removeRating = async (req, res) => {
  try {
    await Rating.destroy({ where: { userId: req.user.id, filmId: req.params.filmId } })
    res.status(204).end()
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.getHistory = async (req, res) => {
  try {
    const historique = await History.findAll({
      where: { userId: req.user.id },
      include: Film,
      order: [['viewedAt', 'DESC']],
      limit: 50
    })
    res.json(historique)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

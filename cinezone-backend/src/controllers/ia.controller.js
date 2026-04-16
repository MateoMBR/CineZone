const logger = require('../utils/logger')
const { Op } = require('sequelize')
const { Film, Favorite, Watchlist, Rating } = require('../models')
const mistral = require('../services/mistral.service')

exports.recommend = async (req, res) => {
  try {
    const userId = req.user.id

    const favs = await Favorite.findAll({ where: { userId }, include: Film })
    const watchlist = await Watchlist.findAll({ where: { userId }, include: Film })
    const notes = await Rating.findAll({ where: { userId }, include: Film })
    const tousLesFilms = await Film.findAll({ limit: 100, order: [['rating', 'DESC']] })

    // films déjà vus ou en favoris → on les exclut des recos
    const dejaVus = new Set([
      ...favs.map(f => f.filmId),
      ...watchlist.filter(w => w.status === 'vu').map(w => w.filmId)
    ])

    const dispo = tousLesFilms.filter(f => !dejaVus.has(f.id))
    logger.info(`recommandations user ${userId} - ${dispo.length} films dispo`)

    const reco = await mistral.getRecommendations({ favorites: favs, watchlist, ratings: notes, availableFilms: dispo })

    const ids = reco.map(r => r.filmId)
    const films = await Film.findAll({ where: { id: { [Op.in]: ids } } })

    res.json(
      reco
        .map(r => ({ film: films.find(f => f.id === r.filmId), reason: r.reason }))
        .filter(r => r.film)
    )
  } catch (err) {
    logger.info('erreur recommandations :', err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.chat = async (req, res) => {
  try {
    const { message, history = [] } = req.body
    const { reply, filters } = await mistral.chat(message, history)

    let films = []
    if (filters) {
      const where = {}
      if (filters.category) where.category = { [Op.like]: `%${filters.category}%` }
      if (filters.minRating) where.rating = { [Op.gte]: parseFloat(filters.minRating) }
      if (filters.search) where.title = { [Op.like]: `%${filters.search}%` }
      films = await Film.findAll({ where, limit: 6, order: [['rating', 'DESC']] })
    }

    res.json({ reply, films })
  } catch (err) {
    logger.info('chat erreur :', err)
    res.status(500).json({ message: 'Erreur' })
  }
}

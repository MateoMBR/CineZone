const logger = require('../utils/logger')
const { Op } = require('sequelize')
const { Film, History } = require('../models')

exports.getAll = async (req, res) => {
  try {
    const { category, minRating, search, sort, page = 1, limit = 20 } = req.query

    const where = {}
    if (category) where.category = category
    if (minRating) where.rating = { [Op.gte]: parseFloat(minRating) }
    if (search) where.title = { [Op.like]: `%${search}%` }

    let order = [['rating', 'DESC']]
    if (sort === 'rating_asc') order = [['rating', 'ASC']]
    if (sort === 'year_desc') order = [['year', 'DESC']]
    if (sort === 'title_asc') order = [['title', 'ASC']]

    const nb = parseInt(limit)
    const offset = (parseInt(page) - 1) * nb

    const { count, rows: films } = await Film.findAndCountAll({ where, order, limit: nb, offset })

    res.json({
      films,
      total: count,
      page: parseInt(page),
      totalPages: Math.ceil(count / nb)
    })
  } catch (err) {
    logger.info('getAll films erreur :', err)
    res.status(500).json({ message: 'Erreur serveur' })
  }
}

exports.getOne = async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id)
    if (!film) return res.status(404).json({ message: 'Film introuvable' })

    if (req.user) {
      History.findOrCreate({
        where: { userId: req.user.id, filmId: film.id },
        defaults: { viewedAt: new Date() }
      }).catch(err => logger.info('historique erreur :', err))
    }

    res.json(film)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.getCategories = async (req, res) => {
  try {
    const rows = await Film.findAll({ attributes: ['category'], group: ['category'], raw: true })
    res.json(rows.map(r => r.category).filter(Boolean).sort())
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

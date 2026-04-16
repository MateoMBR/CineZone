const logger = require('../utils/logger')
const { validationResult } = require('express-validator')
const { Film, User } = require('../models')
const tmdb = require('../services/tmdb.service')

exports.createFilm = async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() })

  try {
    const { title, description, category, rating, year, posterUrl: bodyPoster } = req.body
    const posterUrl = req.file ? `/uploads/${req.file.filename}` : bodyPoster
    const film = await Film.create({ title, description, category, rating, year, posterUrl })
    res.status(201).json(film)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur creation film' })
  }
}

exports.updateFilm = async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id)
    if (!film) return res.status(404).json({ message: 'Film introuvable' })

    const { title, description, category, rating, year } = req.body
    if (title) film.title = title
    if (description !== undefined) film.description = description
    if (category) film.category = category
    if (rating) film.rating = rating
    if (year) film.year = year
    if (req.file) film.posterUrl = `/uploads/${req.file.filename}`

    await film.save()
    res.json(film)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.deleteFilm = async (req, res) => {
  try {
    await Film.destroy({ where: { id: req.params.id } })
    res.status(204).end()
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.importTmdb = async (req, res) => {
  try {
    const { tmdbId } = req.body
    const existant = await Film.findOne({ where: { tmdbId } })
    if (existant) return res.status(409).json({ message: 'Film déjà importé' })

    const data = await tmdb.getFilmById(tmdbId)
    const film = await Film.create(data)
    res.status(201).json(film)
  } catch (err) {
    logger.info('import tmdb erreur :', err)
    res.status(500).json({ message: 'Erreur import TMDB' })
  }
}

exports.uploadPoster = async (req, res) => {
  try {
    const film = await Film.findByPk(req.params.id)
    if (!film) return res.status(404).json({ message: 'Film introuvable' })
    film.posterUrl = `/uploads/${req.file.filename}`
    await film.save()
    res.json(film)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll({ attributes: { exclude: ['password'] } })
    res.json(users)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

exports.updateUserRole = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id)
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' })
    user.role = req.body.role
    await user.save()
    res.json({ id: user.id, username: user.username, email: user.email, role: user.role })
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

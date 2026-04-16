const logger = require('../utils/logger')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { validationResult } = require('express-validator')
const { User } = require('../models')

// genere le token jwt
const genToken = (u) => jwt.sign(
  { id: u.id, username: u.username, role: u.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
)

exports.register = async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() })

  const { username, email, password } = req.body

  try {
    const emailExiste = await User.findOne({ where: { email } })
    if (emailExiste) return res.status(409).json({ message: 'Email déjà utilisé' })

    const usernameExiste = await User.findOne({ where: { username } })
    if (usernameExiste) return res.status(409).json({ message: "Ce nom d'utilisateur est déjà pris" })

    const hash = await bcrypt.hash(password, 10)
    const user = await User.create({ username, email, password: hash })

    const token = genToken(user)
    res.status(201).json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role } })
  } catch (err) {
    logger.info('erreur register :', err)
    res.status(500).json({ message: 'Erreur serveur' })
  }
}

exports.login = async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(422).json({ errors: errors.array() })

  const { email, password } = req.body

  try {
    const user = await User.findOne({ where: { email } })
    if (!user) return res.status(401).json({ message: 'Identifiants incorrects' })

    const ok = await bcrypt.compare(password, user.password)
    if (!ok) return res.status(401).json({ message: 'Identifiants incorrects' })

    res.json({ token: genToken(user), user: { id: user.id, username: user.username, email: user.email, role: user.role } })
  } catch (err) {
    logger.info('erreur login :', err)
    res.status(500).json({ message: 'Erreur serveur' })
  }
}

exports.me = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, { attributes: { exclude: ['password'] } })
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' })
    res.json(user)
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur serveur' })
  }
}

exports.updateMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id)
    if (req.body.username) user.username = req.body.username
    if (req.body.email) user.email = req.body.email
    if (req.body.password) user.password = await bcrypt.hash(req.body.password, 10)
    await user.save()
    res.json({ id: user.id, username: user.username, email: user.email, role: user.role })
  } catch (err) {
    logger.info(err)
    res.status(500).json({ message: 'Erreur' })
  }
}

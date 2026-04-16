const logger = require('../utils/logger')
const jwt = require('jsonwebtoken')

module.exports = (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token manquant' })
  }
  try {
    const tok = header.split(' ')[1]
    req.user = jwt.verify(tok, process.env.JWT_SECRET)
    next()
  } catch (err) {
    logger.info('token invalide :', err.message)
    res.status(401).json({ message: 'Token invalide ou expiré' })
  }
}

require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const logger = require("./utils/logger")
const { sequelize } = require('./models')

const authRoutes = require('./routes/auth.routes')
const filmRoutes = require('./routes/film.routes')
const memberRoutes = require('./routes/member.routes')
const adminRoutes = require('./routes/admin.routes')
const iaRoutes = require('./routes/ia.routes')

const app = express()
// port défini dans .env
const PORT = process.env.PORT || 8000

// sécurité headers http
app.use(helmet())
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }))
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

// rate limiting global
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100,
  message: { message: 'Trop de requêtes, réessayez dans 15 minutes' }
})
app.use('/api', limiter)

// rate limiting plus strict sur auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Trop de tentatives de connexion' }
})
app.use('/api/auth/login', authLimiter)
app.use('/api/auth/register', authLimiter)

app.use('/api/auth', authRoutes)
app.use('/api/films', filmRoutes)
app.use('/api/me', memberRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/ia', iaRoutes)

app.get('/api/health', (_, res) => res.json({ status: 'ok' }))

app.use((err, req, res, next) => {
  logger.info('erreur globale :', err.stack)
  res.status(err.status || 500).json({ message: err.message || 'Erreur serveur' })
})

sequelize.sync({ alter: false })
  .then(() => {
    logger.info('bdd ok')
    app.listen(PORT, () => logger.info(`serveur lancé sur le port ${PORT}`))
  })
  .catch(err => {
    logger.info('erreur bdd :', err)
    process.exit(1)
  })

require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')
const { sequelize } = require('./models')

const authRoutes = require('./routes/auth.routes')
const filmRoutes = require('./routes/film.routes')
const memberRoutes = require('./routes/member.routes')
const adminRoutes = require('./routes/admin.routes')
const iaRoutes = require('./routes/ia.routes')

const app = express()
// port défini dans .env
const PORT = process.env.PORT || 8000

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))

app.use('/api/auth', authRoutes)
app.use('/api/films', filmRoutes)
app.use('/api/me', memberRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/ia', iaRoutes)

app.get('/api/health', (_, res) => res.json({ status: 'ok' }))

app.use((err, req, res, next) => {
  console.log('erreur globale :', err.stack)
  res.status(err.status || 500).json({ message: err.message || 'Erreur serveur' })
})

sequelize.sync({ alter: false })
  .then(() => {
    console.log('bdd ok')
    app.listen(PORT, () => console.log(`serveur lancé sur le port ${PORT}`))
  })
  .catch(err => {
    console.log('erreur bdd :', err)
    process.exit(1)
  })

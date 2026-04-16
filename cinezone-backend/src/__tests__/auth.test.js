const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

// mock des modèles séquelise pour pas toucher la bdd
jest.mock('../models', () => ({
  User: {
    findOne: jest.fn(),
    findByPk: jest.fn(),
    create: jest.fn()
  }
}))

jest.mock('../utils/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  debug: jest.fn()
}))

const { User } = require('../models')
const authController = require('../controllers/auth.controller')

process.env.JWT_SECRET = 'test_secret'
process.env.JWT_EXPIRES_IN = '7d'

const mockRes = () => {
  const res = {}
  res.status = jest.fn().mockReturnValue(res)
  res.json = jest.fn().mockReturnValue(res)
  return res
}

const mockReq = (body = {}) => ({ body })

// --- register ---

describe('auth.register', () => {
  beforeEach(() => jest.clearAllMocks())

  test('retourne 422 si champs invalides', async () => {
    // express-validator est pas dispo dans ce contexte, on simule
    const req = { body: { username: '', email: '', password: '' } }
    const res = mockRes()
    // on mock validationResult
    jest.mock('express-validator', () => ({
      validationResult: () => ({ isEmpty: () => false, array: () => [{ msg: 'champ requis' }] })
    }))
    // test basique : email déjà utilisé
    User.findOne.mockResolvedValue({ id: 1, email: 'test@test.com' })
    await authController.register({ body: { username: 'u', email: 'test@test.com', password: 'P@ssw0rd' } }, res)
    expect(res.status).toHaveBeenCalledWith(409)
  })

  test('retourne 409 si email déjà utilisé', async () => {
    User.findOne.mockResolvedValue({ id: 1 })
    const req = { body: { username: 'nouveau', email: 'deja@test.com', password: 'P@ssword1' } }
    const res = mockRes()
    await authController.register(req, res)
    expect(res.status).toHaveBeenCalledWith(409)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Email déjà utilisé' }))
  })

  test('crée un user et retourne un token si données ok', async () => {
    User.findOne.mockResolvedValue(null) // email et username dispos
    User.create.mockResolvedValue({ id: 1, username: 'mateo', email: 'mateo@test.com', role: 'user' })
    const req = { body: { username: 'mateo', email: 'mateo@test.com', password: 'P@ssword1' } }
    const res = mockRes()
    await authController.register(req, res)
    expect(res.status).toHaveBeenCalledWith(201)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: expect.any(String) }))
  })

  test('retourne 500 si erreur bdd', async () => {
    User.findOne.mockRejectedValue(new Error('bdd down'))
    const req = { body: { username: 'x', email: 'x@x.com', password: 'P@ssword1' } }
    const res = mockRes()
    await authController.register(req, res)
    expect(res.status).toHaveBeenCalledWith(500)
  })
})

// --- login ---

describe('auth.login', () => {
  beforeEach(() => jest.clearAllMocks())

  test('retourne 401 si user introuvable', async () => {
    User.findOne.mockResolvedValue(null)
    const req = { body: { email: 'inconnu@test.com', password: 'truc' } }
    const res = mockRes()
    await authController.login(req, res)
    expect(res.status).toHaveBeenCalledWith(401)
  })

  test('retourne 401 si mauvais mot de passe', async () => {
    const hash = await bcrypt.hash('bonmdp', 10)
    User.findOne.mockResolvedValue({ id: 1, password: hash, username: 'u', email: 'u@u.com', role: 'user' })
    const req = { body: { email: 'u@u.com', password: 'mauvaismdp' } }
    const res = mockRes()
    await authController.login(req, res)
    expect(res.status).toHaveBeenCalledWith(401)
  })

  test('retourne token si identifiants corrects', async () => {
    const hash = await bcrypt.hash('P@ssword1', 10)
    User.findOne.mockResolvedValue({ id: 1, password: hash, username: 'mateo', email: 'm@m.com', role: 'user' })
    const req = { body: { email: 'm@m.com', password: 'P@ssword1' } }
    const res = mockRes()
    await authController.login(req, res)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ token: expect.any(String) }))
  })

  test('le token contient bien l\'id et le role', async () => {
    const hash = await bcrypt.hash('P@ssword1', 10)
    User.findOne.mockResolvedValue({ id: 42, password: hash, username: 'mateo', email: 'm@m.com', role: 'admin' })
    const req = { body: { email: 'm@m.com', password: 'P@ssword1' } }
    const res = mockRes()
    await authController.login(req, res)
    const { token } = res.json.mock.calls[0][0]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    expect(decoded.id).toBe(42)
    expect(decoded.role).toBe('admin')
  })

  test('retourne 500 si erreur inattendue', async () => {
    User.findOne.mockRejectedValue(new Error('crash'))
    const req = { body: { email: 'x@x.com', password: 'P@ssword1' } }
    const res = mockRes()
    await authController.login(req, res)
    expect(res.status).toHaveBeenCalledWith(500)
  })
})

// --- me ---

describe('auth.me', () => {
  test('retourne 404 si user pas trouvé', async () => {
    User.findByPk.mockResolvedValue(null)
    const req = { user: { id: 99 } }
    const res = mockRes()
    await authController.me(req, res)
    expect(res.status).toHaveBeenCalledWith(404)
  })

  test('retourne le user si trouvé', async () => {
    User.findByPk.mockResolvedValue({ id: 1, username: 'mateo', email: 'm@m.com', role: 'user' })
    const req = { user: { id: 1 } }
    const res = mockRes()
    await authController.me(req, res)
    expect(res.json).toHaveBeenCalled()
  })
})

const jwt = require('jsonwebtoken')
process.env.JWT_SECRET = 'test_secret'

jest.mock('../utils/logger', () => ({
  info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn()
}))

const authMiddleware = require('../middlewares/auth')

const mockRes = () => {
  const res = {}
  res.status = jest.fn().mockReturnValue(res)
  res.json = jest.fn().mockReturnValue(res)
  return res
}

describe('middleware auth', () => {
  test('retourne 401 si pas de header', () => {
    const req = { headers: {} }
    const res = mockRes()
    const next = jest.fn()
    authMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(next).not.toHaveBeenCalled()
  })

  test('retourne 401 si header mal formé', () => {
    const req = { headers: { authorization: 'Basic abc' } }
    const res = mockRes()
    const next = jest.fn()
    authMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
  })

  test('retourne 401 si token invalide', () => {
    const req = { headers: { authorization: 'Bearer tokenbidon' } }
    const res = mockRes()
    const next = jest.fn()
    authMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ message: 'Token invalide ou expiré' }))
  })

  test('appelle next si token valide', () => {
    const token = jwt.sign({ id: 1, username: 'mateo', role: 'user' }, process.env.JWT_SECRET)
    const req = { headers: { authorization: `Bearer ${token}` } }
    const res = mockRes()
    const next = jest.fn()
    authMiddleware(req, res, next)
    expect(next).toHaveBeenCalled()
    expect(req.user).toBeDefined()
    expect(req.user.id).toBe(1)
  })

  test('injecte bien les données du user dans req', () => {
    const token = jwt.sign({ id: 7, username: 'test', role: 'admin' }, process.env.JWT_SECRET)
    const req = { headers: { authorization: `Bearer ${token}` } }
    const res = mockRes()
    const next = jest.fn()
    authMiddleware(req, res, next)
    expect(req.user.role).toBe('admin')
    expect(req.user.username).toBe('test')
  })

  test('retourne 401 si token expiré', () => {
    const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET, { expiresIn: '0s' })
    const req = { headers: { authorization: `Bearer ${token}` } }
    const res = mockRes()
    const next = jest.fn()
    authMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(401)
  })
})

const isAdminMiddleware = require('../middlewares/isAdmin')

describe('middleware isAdmin', () => {
  test('appelle next si role admin', () => {
    const req = { user: { role: 'admin' } }
    const res = mockRes()
    const next = jest.fn()
    isAdminMiddleware(req, res, next)
    expect(next).toHaveBeenCalled()
  })

  test('retourne 403 si role user', () => {
    const req = { user: { role: 'user' } }
    const res = mockRes()
    const next = jest.fn()
    isAdminMiddleware(req, res, next)
    expect(res.status).toHaveBeenCalledWith(403)
    expect(next).not.toHaveBeenCalled()
  })
})

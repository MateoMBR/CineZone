jest.mock('../models', () => ({
  Film: {
    findAndCountAll: jest.fn(),
    findByPk: jest.fn(),
    findAll: jest.fn()
  },
  History: {
    findOrCreate: jest.fn()
  }
}))

jest.mock('../utils/logger', () => ({
  info: jest.fn(), error: jest.fn(), warn: jest.fn(), debug: jest.fn()
}))

const { Film, History } = require('../models')
const filmController = require('../controllers/film.controller')

const mockRes = () => {
  const res = {}
  res.status = jest.fn().mockReturnValue(res)
  res.json = jest.fn().mockReturnValue(res)
  return res
}

// --- getAll ---

describe('film.getAll', () => {
  beforeEach(() => jest.clearAllMocks())

  test('retourne les films avec pagination', async () => {
    Film.findAndCountAll.mockResolvedValue({ count: 50, rows: [{ id: 1, title: 'Test' }] })
    const req = { query: { page: '1', limit: '20' } }
    const res = mockRes()
    await filmController.getAll(req, res)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
      films: expect.any(Array),
      total: 50,
      page: 1,
      totalPages: 3
    }))
  })

  test('filtre par catégorie si fourni', async () => {
    Film.findAndCountAll.mockResolvedValue({ count: 5, rows: [] })
    const req = { query: { category: 'Action', page: '1', limit: '20' } }
    const res = mockRes()
    await filmController.getAll(req, res)
    const callArgs = Film.findAndCountAll.mock.calls[0][0]
    expect(callArgs.where.category).toBe('Action')
  })

  test('filtre par note minimale', async () => {
    Film.findAndCountAll.mockResolvedValue({ count: 2, rows: [] })
    const req = { query: { minRating: '7', page: '1', limit: '20' } }
    const res = mockRes()
    await filmController.getAll(req, res)
    const callArgs = Film.findAndCountAll.mock.calls[0][0]
    expect(callArgs.where.rating).toBeDefined()
  })

  test('tri rating_asc appliqué', async () => {
    Film.findAndCountAll.mockResolvedValue({ count: 0, rows: [] })
    const req = { query: { sort: 'rating_asc', page: '1', limit: '20' } }
    const res = mockRes()
    await filmController.getAll(req, res)
    const callArgs = Film.findAndCountAll.mock.calls[0][0]
    expect(callArgs.order).toEqual([['rating', 'ASC']])
  })

  test('retourne 500 si erreur bdd', async () => {
    Film.findAndCountAll.mockRejectedValue(new Error('erreur'))
    const req = { query: {} }
    const res = mockRes()
    await filmController.getAll(req, res)
    expect(res.status).toHaveBeenCalledWith(500)
  })
})

// --- getOne ---

describe('film.getOne', () => {
  beforeEach(() => jest.clearAllMocks())

  test('retourne 404 si film inconnu', async () => {
    Film.findByPk.mockResolvedValue(null)
    const req = { params: { id: '999' }, user: null }
    const res = mockRes()
    await filmController.getOne(req, res)
    expect(res.status).toHaveBeenCalledWith(404)
  })

  test('retourne le film si trouvé', async () => {
    Film.findByPk.mockResolvedValue({ id: 1, title: 'Inception' })
    History.findOrCreate.mockResolvedValue([{}, true])
    const req = { params: { id: '1' }, user: { id: 5 } }
    const res = mockRes()
    await filmController.getOne(req, res)
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ title: 'Inception' }))
  })

  test('enregistre dans l\'historique si user connecté', async () => {
    Film.findByPk.mockResolvedValue({ id: 1, title: 'Test' })
    History.findOrCreate.mockResolvedValue([{}, true])
    const req = { params: { id: '1' }, user: { id: 3 } }
    const res = mockRes()
    await filmController.getOne(req, res)
    expect(History.findOrCreate).toHaveBeenCalled()
  })

  test('ne crée pas d\'historique si pas de user', async () => {
    Film.findByPk.mockResolvedValue({ id: 1, title: 'Test' })
    const req = { params: { id: '1' }, user: null }
    const res = mockRes()
    await filmController.getOne(req, res)
    expect(History.findOrCreate).not.toHaveBeenCalled()
  })
})

// --- getCategories ---

describe('film.getCategories', () => {
  test('retourne les catégories triées', async () => {
    Film.findAll.mockResolvedValue([
      { category: 'Thriller' },
      { category: 'Action' },
      { category: null }
    ])
    const req = {}
    const res = mockRes()
    await filmController.getCategories(req, res)
    const result = res.json.mock.calls[0][0]
    expect(result).toEqual(['Action', 'Thriller'])
  })

  test('filtre les catégories nulles', async () => {
    Film.findAll.mockResolvedValue([{ category: null }, { category: '' }])
    const req = {}
    const res = mockRes()
    await filmController.getCategories(req, res)
    expect(res.json).toHaveBeenCalledWith([])
  })
})

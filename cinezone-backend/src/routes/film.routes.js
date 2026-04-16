const { Router } = require('express');
const jwt = require('jsonwebtoken');
const ctrl = require('../controllers/film.controller');

const router = Router();

const optionalAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try { req.user = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET); } catch {}
  }
  next();
};

router.get('/categories', ctrl.getCategories);
router.get('/', ctrl.getAll);
router.get('/:id', optionalAuth, ctrl.getOne);

module.exports = router;

const { Router } = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/auth.controller');
const auth = require('../middlewares/auth');

const router = Router();

router.post('/register',
  body('username').trim().isLength({ min: 3, max: 30 }),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }).matches(/[A-Z]/).matches(/[0-9]/),
  ctrl.register
);

router.post('/login',
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  ctrl.login
);

router.get('/me', auth, ctrl.me);
router.put('/me', auth, ctrl.updateMe);

module.exports = router;

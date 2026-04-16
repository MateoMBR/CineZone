const { Router } = require('express');
const ctrl = require('../controllers/ia.controller');
const auth = require('../middlewares/auth');

const router = Router();

router.post('/recommandations', auth, ctrl.recommend);
router.post('/chat', ctrl.chat);

module.exports = router;

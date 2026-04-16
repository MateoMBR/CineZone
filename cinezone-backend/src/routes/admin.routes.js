const { Router } = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/admin.controller');
const auth = require('../middlewares/auth');
const isAdmin = require('../middlewares/isAdmin');
const upload = require('../middlewares/upload');

const router = Router();
router.use(auth, isAdmin);

router.post('/films',
  upload.single('poster'),
  body('title').trim().notEmpty().isLength({ max: 200 }),
  body('rating').optional().isFloat({ min: 0, max: 10 }),
  body('year').optional().isInt({ min: 1888, max: 2030 }),
  ctrl.createFilm
);
router.put('/films/:id', upload.single('poster'), ctrl.updateFilm);
router.delete('/films/:id', ctrl.deleteFilm);
router.post('/films/import-tmdb', ctrl.importTmdb);
router.post('/films/:id/upload', upload.single('poster'), ctrl.uploadPoster);
router.get('/users', ctrl.getUsers);
router.put('/users/:id/role', ctrl.updateUserRole);

module.exports = router;

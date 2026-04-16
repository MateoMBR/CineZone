const { Router } = require('express');
const ctrl = require('../controllers/member.controller');
const auth = require('../middlewares/auth');

const router = Router();
router.use(auth);

router.get('/favorites', ctrl.getFavorites);
router.post('/favorites/:filmId', ctrl.addFavorite);
router.delete('/favorites/:filmId', ctrl.removeFavorite);

router.get('/watchlist', ctrl.getWatchlist);
router.post('/watchlist/:filmId', ctrl.addWatchlist);
router.put('/watchlist/:filmId', ctrl.updateWatchlist);
router.delete('/watchlist/:filmId', ctrl.removeWatchlist);

router.get('/ratings', ctrl.getRatings);
router.post('/ratings/:filmId', ctrl.upsertRating);
router.delete('/ratings/:filmId', ctrl.removeRating);

router.get('/history', ctrl.getHistory);

module.exports = router;

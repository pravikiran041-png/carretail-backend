const express = require('express');
const { addFavorite, getFavorites, removeFavorite } = require('../controllers/favorite.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);
router.post('/', addFavorite);
router.get('/', getFavorites);
router.delete('/:carId', removeFavorite);

module.exports = router;

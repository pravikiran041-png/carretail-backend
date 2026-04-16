const express = require('express');
const {
  getCars, getCarById, createCar,
  updateCar, deleteCar, updateCarStatus
} = require('../controllers/car.controller');
const { authenticate, authorize, optionalAuthenticate } = require('../middleware/auth.middleware');

const upload = require('../utils/multer');

const router = express.Router();

router.get('/', optionalAuthenticate, getCars);
router.get('/my-listings', authenticate, authorize('DEALER'), getCars); // Reusing getCars with special logic or adding a new controller
router.get('/:id', getCarById);
router.post('/', authenticate, authorize('DEALER', 'ADMIN'), upload.array('images', 10), createCar);
router.patch('/:id/status', authenticate, authorize('ADMIN'), updateCarStatus);
router.put('/:id', authenticate, authorize('DEALER', 'ADMIN'), updateCar);
router.delete('/:id', authenticate, authorize('DEALER', 'ADMIN'), deleteCar);

module.exports = router;

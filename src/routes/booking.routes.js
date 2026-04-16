const express = require('express');
const { createBooking, getMyBookings, updateBookingStatus } = require('../controllers/booking.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);
router.post('/', createBooking);
router.get('/my', getMyBookings);
router.patch('/:id/status', updateBookingStatus);

module.exports = router;

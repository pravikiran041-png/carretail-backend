const prisma = require('../config/db');

const createBooking = async (req, res) => {
  try {
    const { carId, type, scheduledAt, notes } = req.body;

    const car = await prisma.car.findUnique({ where: { id: carId } });
    if (!car || !car.isAvailable) {
      return res.status(404).json({ success: false, message: 'Car not available' });
    }

    const booking = await prisma.booking.create({
      data: {
        userId: req.user.id,
        carId,
        type,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        notes
      },
      include: {
        car: { select: { title: true, make: true, model: true, year: true, price: true } }
      }
    });

    res.status(201).json({ success: true, data: booking });
  } catch (error) {
    console.error('createBooking error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getMyBookings = async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: {
        car: {
          select: {
            title: true, make: true, model: true,
            year: true, price: true, images: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['CONFIRMED', 'CANCELLED', 'COMPLETED'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const booking = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (req.user.role === 'USER' && booking.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updated = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { createBooking, getMyBookings, updateBookingStatus };

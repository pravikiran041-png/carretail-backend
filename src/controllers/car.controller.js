const prisma = require('../config/db');

const getCars = async (req, res) => {
  try {
    const {
      minPrice, maxPrice, minMileage, maxMileage,
      city, state, make, model, year,
      bodyType, transmission, fuelType,
      page = 1, limit = 10, sortBy = 'createdAt', order = 'desc'
    } = req.query;

    const where = { status: 'APPROVED', isAvailable: true };

    // If status is provided and user is ADMIN, filter by status
    if (req.query.status && req.user && req.user.role === 'ADMIN') {
      where.status = req.query.status;
      delete where.isAvailable; // Admins can see unavailable cars if needed
    }

    // If it's a dealer fetching their own listings
    if (req.originalUrl.includes('my-listings')) {
      const dealer = await prisma.dealer.findUnique({ where: { userId: req.user.id } });
      if (!dealer) return res.status(404).json({ success: false, message: 'Dealer profile not found' });
      delete where.status; // Dealers see all their listings (pending/approved)
      delete where.isAvailable;
      where.dealerId = dealer.id;
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }
    if (minMileage || maxMileage) {
      where.mileage = {};
      if (minMileage) where.mileage.gte = parseInt(minMileage);
      if (maxMileage) where.mileage.lte = parseInt(maxMileage);
    }
    if (city) where.city = { contains: city, mode: 'insensitive' };
    if (state) where.state = { contains: state, mode: 'insensitive' };
    if (make) where.make = { contains: make, mode: 'insensitive' };
    if (model) where.model = { contains: model, mode: 'insensitive' };
    if (year) where.year = parseInt(year);
    if (bodyType) where.bodyType = { contains: bodyType, mode: 'insensitive' };
    if (transmission) where.transmission = { contains: transmission, mode: 'insensitive' };
    if (fuelType) where.fuelType = { contains: fuelType, mode: 'insensitive' };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [cars, total] = await Promise.all([
      prisma.car.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { [sortBy]: order },
        include: {
          dealer: {
            select: { businessName: true, city: true, state: true }
          }
        }
      }),
      prisma.car.count({ where })
    ]);

    res.json({
      success: true,
      data: cars,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('getCars error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getCarById = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({
      where: { id: req.params.id },
      include: {
        dealer: {
          select: { businessName: true, city: true, state: true, isVerified: true }
        }
      }
    });

    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    res.json({ success: true, data: car });
  } catch (error) {
    console.error('getCarById error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const createCar = async (req, res) => {
  try {
    const fs = require('fs');
    const uploadDir = 'public/uploads/cars';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const dealer = await prisma.dealer.findUnique({
      where: { userId: req.user.id }
    });

    if (!dealer) {
      return res.status(403).json({ success: false, message: 'Dealer profile not found' });
    }

    const {
      title, make, model, year, price, mileage,
      color, transmission, fuelType, bodyType,
      description, city, state, zipCode
    } = req.body;

    const images = req.files ? req.files.map(file => `/uploads/cars/${file.filename}`) : [];

    const car = await prisma.car.create({
      data: {
        dealerId: dealer.id,
        title, make, model,
        year: parseInt(year) || 0,
        price: parseFloat(price) || 0,
        mileage: parseInt(mileage) || 0,
        color, transmission, fuelType, bodyType,
        description, city, state, zipCode,
        images,
        status: 'PENDING'
      }
    });

    res.status(201).json({ success: true, data: car });
  } catch (error) {
    console.error('createCar error details:', error);
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
};

const updateCar = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({ where: { id: req.params.id } });
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    const dealer = await prisma.dealer.findUnique({ where: { userId: req.user.id } });
    const isAdmin = req.user.role === 'ADMIN';

    if (!isAdmin && (!dealer || dealer.id !== car.dealerId)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const updatedCar = await prisma.car.update({
      where: { id: req.params.id },
      data: req.body
    });

    res.json({ success: true, data: updatedCar });
  } catch (error) {
    console.error('updateCar error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteCar = async (req, res) => {
  try {
    const car = await prisma.car.findUnique({ where: { id: req.params.id } });
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    const dealer = await prisma.dealer.findUnique({ where: { userId: req.user.id } });
    const isAdmin = req.user.role === 'ADMIN';

    if (!isAdmin && (!dealer || dealer.id !== car.dealerId)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await prisma.car.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Car deleted successfully' });
  } catch (error) {
    console.error('deleteCar error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const approveCar = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const car = await prisma.car.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.json({ success: true, data: car });
  } catch (error) {
    console.error('approveCar error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateCarStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['PENDING', 'APPROVED', 'REJECTED'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const car = await prisma.car.update({
      where: { id: req.params.id },
      data: { status }
    });

    res.json({ success: true, data: car });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  getCars,
  getCarById,
  createCar,
  updateCar,
  deleteCar,
  updateCarStatus
};

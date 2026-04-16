const prisma = require('../config/db');

const registerDealer = async (req, res) => {
  try {
    const existing = await prisma.dealer.findUnique({
      where: { userId: req.user.id }
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'Dealer profile already exists' });
    }

    const {
      businessName, address, city,
      state, zipCode, licenseNumber
    } = req.body;

    const dealer = await prisma.dealer.create({
      data: {
        userId: req.user.id,
        businessName,
        address,
        city,
        state,
        zipCode,
        licenseNumber
      }
    });

    res.status(201).json({ success: true, data: dealer });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, message: 'License number already registered' });
    }
    console.error('registerDealer error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDealerProfile = async (req, res) => {
  try {
    const dealer = await prisma.dealer.findUnique({
      where: { userId: req.user.id },
      include: {
        cars: {
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    });

    if (!dealer) {
      return res.status(404).json({ success: false, message: 'Dealer profile not found' });
    }

    res.json({ success: true, data: dealer });
  } catch (error) {
    console.error('getDealerProfile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateDealerProfile = async (req, res) => {
  try {
    const dealer = await prisma.dealer.update({
      where: { userId: req.user.id },
      data: req.body
    });

    res.json({ success: true, data: dealer });
  } catch (error) {
    console.error('updateDealerProfile error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getDealerInventory = async (req, res) => {
  try {
    const dealer = await prisma.dealer.findUnique({
      where: { userId: req.user.id }
    });

    if (!dealer) {
      return res.status(404).json({ success: false, message: 'Dealer profile not found' });
    }

    const cars = await prisma.car.findMany({
      where: { dealerId: dealer.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: cars });
  } catch (error) {
    console.error('getDealerInventory error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = {
  registerDealer,
  getDealerProfile,
  updateDealerProfile,
  getDealerInventory
};

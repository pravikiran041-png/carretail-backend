const prisma = require('../config/db');

const addFavorite = async (req, res) => {
  try {
    const { carId } = req.body;

    const car = await prisma.car.findUnique({ where: { id: carId } });
    if (!car) {
      return res.status(404).json({ success: false, message: 'Car not found' });
    }

    const favorite = await prisma.favorite.create({
      data: { userId: req.user.id, carId },
      include: { car: true }
    });

    res.status(201).json({ success: true, data: favorite });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, message: 'Already in favorites' });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getFavorites = async (req, res) => {
  try {
    const favorites = await prisma.favorite.findMany({
      where: { userId: req.user.id },
      include: {
        car: {
          include: {
            dealer: { select: { businessName: true, city: true, state: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: favorites });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const removeFavorite = async (req, res) => {
  try {
    const favorite = await prisma.favorite.findFirst({
      where: { userId: req.user.id, carId: req.params.carId }
    });

    if (!favorite) {
      return res.status(404).json({ success: false, message: 'Favorite not found' });
    }

    await prisma.favorite.delete({ where: { id: favorite.id } });
    res.json({ success: true, message: 'Removed from favorites' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { addFavorite, getFavorites, removeFavorite };

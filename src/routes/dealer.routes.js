const express = require('express');
const {
  registerDealer,
  getDealerProfile,
  updateDealerProfile,
  getDealerInventory
} = require('../controllers/dealer.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate);
router.post('/register', authorize('DEALER', 'ADMIN'), registerDealer);
router.get('/profile', authorize('DEALER', 'ADMIN'), getDealerProfile);
router.put('/profile', authorize('DEALER', 'ADMIN'), updateDealerProfile);
router.get('/inventory', authorize('DEALER', 'ADMIN'), getDealerInventory);

module.exports = router;

const express = require('express');
const { getUsers, deleteUser } = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', getUsers);
router.delete('/:id', deleteUser);

module.exports = router;

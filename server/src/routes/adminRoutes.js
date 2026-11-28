const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const c = require('../controllers/adminController');

const router = express.Router();

router.get('/dashboard', protect, adminOnly, c.dashboard);

module.exports = router;

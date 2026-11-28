const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const c = require('../controllers/userController');

const router = express.Router();

router.get('/admin', protect, adminOnly, c.listAdmin);
router.patch('/admin/:id/block', protect, adminOnly, c.toggleBlock);

module.exports = router;

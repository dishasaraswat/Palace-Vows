const express = require('express');
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');
const c = require('../controllers/contactController');

const router = express.Router();

router.post('/', optionalAuth, c.create);
router.get('/admin', protect, adminOnly, c.listAdmin);
router.patch('/admin/:id/read', protect, adminOnly, c.markRead);
router.delete('/admin/:id', protect, adminOnly, c.remove);

module.exports = router;

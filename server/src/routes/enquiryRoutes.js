const express = require('express');
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');
const c = require('../controllers/enquiryController');

const router = express.Router();

router.post('/', optionalAuth, c.create);
router.get('/mine', protect, c.mine);
router.get('/admin', protect, adminOnly, c.listAdmin);
router.patch('/admin/:id', protect, adminOnly, c.updateStatus);
router.delete('/admin/:id', protect, adminOnly, c.remove);

module.exports = router;

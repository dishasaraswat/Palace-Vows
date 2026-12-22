const express = require('express');
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const c = require('../controllers/applicationController');

const router = express.Router();

router.post('/', optionalAuth, upload.single('image'), c.create);
router.get('/admin', protect, adminOnly, c.listAdmin);
router.post('/admin/:id/approve', protect, adminOnly, c.approve);
router.post('/admin/:id/reject', protect, adminOnly, c.reject);

module.exports = router;

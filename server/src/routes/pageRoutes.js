const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const c = require('../controllers/pageController');

const router = express.Router();

router.get('/admin', protect, adminOnly, c.listAdmin);
router.get('/admin/:id', protect, adminOnly, c.getAdmin);
router.post('/admin', protect, adminOnly, upload.single('heroImage'), c.create);
router.put('/admin/:id', protect, adminOnly, upload.single('heroImage'), c.update);
router.get('/:slug', c.getPublic);

module.exports = router;

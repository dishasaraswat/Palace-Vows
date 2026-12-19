const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const c = require('../controllers/settingsController');

const router = express.Router();

router.get('/', c.getPublic);
router.get('/stats', c.getStats);
router.get('/hero-slides', c.getHeroSlides);
router.put('/admin', protect, adminOnly, c.update);

module.exports = router;

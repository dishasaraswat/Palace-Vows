const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const c = require('../controllers/wishlistController');

const router = express.Router();

router.get('/', protect, c.getMine);
router.post('/venue', protect, c.toggleVenue);
router.post('/vendor', protect, c.toggleVendor);

module.exports = router;

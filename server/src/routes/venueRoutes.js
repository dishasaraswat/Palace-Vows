const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const c = require('../controllers/venueController');

const router = express.Router();

router.get('/', c.listPublic);
router.get('/match', c.matchVenues);
router.get('/slug/:slug', c.getBySlug);

router.get('/admin', protect, adminOnly, c.listAdmin);
router.get('/admin/:id', protect, adminOnly, c.getAdmin);
router.post('/admin', protect, adminOnly, upload.array('images', 25), c.create);
router.put('/admin/:id', protect, adminOnly, upload.array('images', 25), c.update);
router.delete('/admin/:id', protect, adminOnly, c.remove);
router.patch('/admin/:id/images/reorder', protect, adminOnly, c.reorderImages);
router.delete('/admin/:id/images/:imageId', protect, adminOnly, c.deleteImage);
router.patch('/admin/:id/toggle', protect, adminOnly, c.toggle);

module.exports = router;

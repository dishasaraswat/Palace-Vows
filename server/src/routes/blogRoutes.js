const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const c = require('../controllers/blogController');

const router = express.Router();

router.get('/', c.listPublic);
router.get('/admin', protect, adminOnly, c.listAdmin);
router.get('/admin/:id', protect, adminOnly, c.getAdmin);
router.post('/admin', protect, adminOnly, upload.single('coverImage'), c.create);
router.put('/admin/:id', protect, adminOnly, upload.single('coverImage'), c.update);
router.patch('/admin/:id/publish', protect, adminOnly, c.togglePublish);
router.delete('/admin/:id', protect, adminOnly, c.remove);
router.get('/:slug', c.getBySlug);

module.exports = router;

const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const c = require('../controllers/cityController');

const router = express.Router();

router.get('/', c.listPublic);
router.get('/admin', protect, adminOnly, c.listAdmin);
router.post('/admin', protect, adminOnly, c.create);
router.put('/admin/:id', protect, adminOnly, c.update);
router.delete('/admin/:id', protect, adminOnly, c.remove);

module.exports = router;

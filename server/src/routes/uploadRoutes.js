const express = require('express');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const c = require('../controllers/uploadController');

const router = express.Router();

router.post('/', protect, adminOnly, upload.single('image'), c.uploadOne);

module.exports = router;

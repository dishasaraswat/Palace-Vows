const asyncHandler = require('../utils/asyncHandler');
const { uploadBuffer } = require('../utils/upload');

const uploadOne = asyncHandler(async (req, res) => {
  if (!req.file) {
    const err = new Error('No file uploaded');
    err.statusCode = 400;
    throw err;
  }
  const image = await uploadBuffer(req.file);
  res.status(201).json(image);
});

module.exports = { uploadOne };

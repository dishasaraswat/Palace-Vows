const City = require('../models/City');
const asyncHandler = require('../utils/asyncHandler');
const { uniqueSlug } = require('../utils/slugify');

const listPublic = asyncHandler(async (_req, res) => {
  const items = await City.find({ active: true }).sort({ name: 1 });
  res.json(items);
});

const listAdmin = asyncHandler(async (_req, res) => {
  const items = await City.find().sort({ name: 1 });
  res.json(items);
});

const create = asyncHandler(async (req, res) => {
  const slug = await uniqueSlug(City, req.body.name);
  const city = await City.create({ name: req.body.name, slug, active: true });
  res.status(201).json(city);
});

const update = asyncHandler(async (req, res) => {
  const city = await City.findById(req.params.id);
  if (!city) {
    const err = new Error('City not found');
    err.statusCode = 404;
    throw err;
  }
  if (req.body.name && req.body.name !== city.name) {
    city.slug = await uniqueSlug(City, req.body.name, city._id);
    city.name = req.body.name;
  }
  if (typeof req.body.active === 'boolean') city.active = req.body.active;
  await city.save();
  res.json(city);
});

const remove = asyncHandler(async (req, res) => {
  const city = await City.findByIdAndDelete(req.params.id);
  if (!city) {
    const err = new Error('City not found');
    err.statusCode = 404;
    throw err;
  }
  res.json({ message: 'City deleted' });
});

module.exports = { listPublic, listAdmin, create, update, remove };

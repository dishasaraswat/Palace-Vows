const mongoose = require('mongoose');
const Venue = require('../models/Venue');
const asyncHandler = require('../utils/asyncHandler');
const { uniqueSlug } = require('../utils/slugify');
const { paginate, paged } = require('../utils/paginate');
const { uploadMany, destroyImage } = require('../utils/upload');

function publicFilter() {
  return { active: true };
}

const listPublic = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = publicFilter();
  if (req.query.ids) {
    const validIds = String(req.query.ids)
      .split(',')
      .map((s) => s.trim())
      .filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return res.json(paged([], 0, page, limit));
    }
    filter._id = { $in: validIds };
  }
  if (req.query.city) filter.city = req.query.city;
  if (req.query.type) filter.type = req.query.type;
  if (req.query.q) filter.name = new RegExp(req.query.q, 'i');
  if (req.query.minPrice || req.query.maxPrice) {
    filter.priceStarting = {};
    if (req.query.minPrice) filter.priceStarting.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.priceStarting.$lte = Number(req.query.maxPrice);
  }
  if (req.query.minCapacity) filter.capacityMax = { $gte: Number(req.query.minCapacity) };
  if (req.query.maxCapacity) filter.capacityMin = { $lte: Number(req.query.maxCapacity) };
  if (req.query.amenities) {
    const list = String(req.query.amenities)
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);
    if (list.length) filter.amenities = { $all: list };
  }
  if (req.query.featured === 'true') filter.featured = true;

  let sort = { createdAt: -1 };
  if (req.query.sort === 'price-asc') sort = { priceStarting: 1 };
  if (req.query.sort === 'price-desc') sort = { priceStarting: -1 };
  if (req.query.sort === 'popular') sort = { rating: -1, featured: -1 };
  if (req.query.sort === 'newest') sort = { createdAt: -1 };

  const [items, total] = await Promise.all([
    Venue.find(filter).sort(sort).skip(skip).limit(limit),
    Venue.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const getBySlug = asyncHandler(async (req, res) => {
  const venue = await Venue.findOne({ slug: req.params.slug, ...publicFilter() });
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  const similar = await Venue.find({
    _id: { $ne: venue._id },
    active: true,
    $or: [{ city: venue.city }, { type: venue.type }],
  }).limit(4);
  res.json({ venue, similar });
});

const listAdmin = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.q) {
    filter.$or = [
      { name: new RegExp(req.query.q, 'i') },
      { city: new RegExp(req.query.q, 'i') },
    ];
  }
  if (req.query.type) filter.type = req.query.type;
  const [items, total] = await Promise.all([
    Venue.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Venue.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const getAdmin = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(venue);
});

const create = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (typeof data.amenities === 'string') {
    try {
      data.amenities = JSON.parse(data.amenities);
    } catch {
      data.amenities = data.amenities.split(',').map((s) => s.trim());
    }
  }
  if (typeof data.faqs === 'string') {
    try {
      data.faqs = JSON.parse(data.faqs);
    } catch {
      data.faqs = [];
    }
  }
  data.slug = await uniqueSlug(Venue, data.name);
  if (req.files?.length) {
    data.images = await uploadMany(req.files);
  }
  const venue = await Venue.create(data);
  res.status(201).json(venue);
});

const update = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  const data = { ...req.body };
  if (typeof data.amenities === 'string') {
    try {
      data.amenities = JSON.parse(data.amenities);
    } catch {
      data.amenities = data.amenities.split(',').map((s) => s.trim());
    }
  }
  if (typeof data.faqs === 'string') {
    try {
      data.faqs = JSON.parse(data.faqs);
    } catch {
      /* keep */
    }
  }
  if (data.name && data.name !== venue.name) {
    data.slug = await uniqueSlug(Venue, data.name, venue._id);
  }
  Object.assign(venue, data);
  if (req.files?.length) {
    const extra = await uploadMany(req.files);
    venue.images = [...(venue.images || []), ...extra];
  }
  await venue.save();
  res.json(venue);
});

const remove = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  for (const img of venue.images || []) {
    await destroyImage(img.publicId);
  }
  await venue.deleteOne();
  res.json({ message: 'Venue deleted' });
});

const deleteImage = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  const img = venue.images.id(req.params.imageId);
  if (!img) {
    const err = new Error('Image not found');
    err.statusCode = 404;
    throw err;
  }
  await destroyImage(img.publicId);
  img.deleteOne();
  await venue.save();
  res.json(venue);
});

const toggle = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  if (typeof req.body.featured === 'boolean') venue.featured = req.body.featured;
  if (typeof req.body.active === 'boolean') venue.active = req.body.active;
  await venue.save();
  res.json(venue);
});

const reorderImages = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  const current = [...(venue.images || [])];
  const { coverImageId, imageIds } = req.body || {};

  if (coverImageId) {
    const idx = current.findIndex((img) => String(img._id) === String(coverImageId));
    if (idx === -1) {
      const err = new Error('Image not found');
      err.statusCode = 404;
      throw err;
    }
    if (idx > 0) {
      const [picked] = current.splice(idx, 1);
      venue.images = [picked, ...current];
      await venue.save();
    }
    return res.json(venue);
  }

  if (Array.isArray(imageIds) && imageIds.length > 0) {
    const byId = new Map(current.map((img) => [String(img._id), img]));
    const next = [];
    const seen = new Set();
    for (const id of imageIds) {
      const key = String(id);
      if (byId.has(key) && !seen.has(key)) {
        next.push(byId.get(key));
        seen.add(key);
      }
    }
    for (const img of current) {
      const key = String(img._id);
      if (!seen.has(key)) next.push(img);
    }
    venue.images = next;
    await venue.save();
  }

  return res.json(venue);
});

module.exports = {
  listPublic,
  getBySlug,
  listAdmin,
  getAdmin,
  create,
  update,
  remove,
  deleteImage,
  reorderImages,
  toggle,
};

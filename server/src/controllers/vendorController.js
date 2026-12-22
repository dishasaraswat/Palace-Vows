const mongoose = require('mongoose');
const Vendor = require('../models/Vendor');
const asyncHandler = require('../utils/asyncHandler');
const { uniqueSlug } = require('../utils/slugify');
const { paginate, paged } = require('../utils/paginate');
const { uploadMany, destroyImage } = require('../utils/upload');

const listPublic = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = { active: true };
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
  if (req.query.category) filter.category = req.query.category;
  if (req.query.city) filter.city = req.query.city;
  if (req.query.q) filter.name = new RegExp(req.query.q, 'i');
  if (req.query.featured === 'true') filter.featured = true;
  const [items, total] = await Promise.all([
    Vendor.find(filter).sort({ featured: -1, createdAt: -1 }).skip(skip).limit(limit),
    Vendor.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const getBySlug = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findOne({ slug: req.params.slug, active: true });
  if (!vendor) {
    const err = new Error('Vendor not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(vendor);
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
  if (req.query.category) filter.category = req.query.category;
  const [items, total] = await Promise.all([
    Vendor.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Vendor.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const getAdmin = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) {
    const err = new Error('Vendor not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(vendor);
});

const create = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = await uniqueSlug(Vendor, data.name);
  if (req.files?.length) data.images = await uploadMany(req.files);
  const vendor = await Vendor.create(data);
  res.status(201).json(vendor);
});

const update = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) {
    const err = new Error('Vendor not found');
    err.statusCode = 404;
    throw err;
  }
  const data = { ...req.body };
  if (data.name && data.name !== vendor.name) {
    data.slug = await uniqueSlug(Vendor, data.name, vendor._id);
  }
  Object.assign(vendor, data);
  if (req.files?.length) {
    const extra = await uploadMany(req.files);
    vendor.images = [...(vendor.images || []), ...extra];
  }
  await vendor.save();
  res.json(vendor);
});

const remove = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) {
    const err = new Error('Vendor not found');
    err.statusCode = 404;
    throw err;
  }
  for (const img of vendor.images || []) await destroyImage(img.publicId);
  await vendor.deleteOne();
  res.json({ message: 'Vendor deleted' });
});

const deleteImage = asyncHandler(async (req, res) => {
  const vendor = await Vendor.findById(req.params.id);
  if (!vendor) {
    const err = new Error('Vendor not found');
    err.statusCode = 404;
    throw err;
  }
  const img = vendor.images.id(req.params.imageId);
  if (!img) {
    const err = new Error('Image not found');
    err.statusCode = 404;
    throw err;
  }
  await destroyImage(img.publicId);
  img.deleteOne();
  await vendor.save();
  res.json(vendor);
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
};

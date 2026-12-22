const VendorApplication = require('../models/VendorApplication');
const Vendor = require('../models/Vendor');
const asyncHandler = require('../utils/asyncHandler');
const { uniqueSlug } = require('../utils/slugify');
const { paginate, paged } = require('../utils/paginate');
const { uploadBuffer } = require('../utils/upload');

const create = asyncHandler(async (req, res) => {
  const data = { ...req.body, user: req.user?._id, status: 'pending' };
  if (req.file) data.image = await uploadBuffer(req.file);
  const app = await VendorApplication.create(data);
  res.status(201).json(app);
});

const listAdmin = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) {
    filter.$or = [
      { businessName: new RegExp(req.query.q, 'i') },
      { email: new RegExp(req.query.q, 'i') },
    ];
  }
  const [items, total] = await Promise.all([
    VendorApplication.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    VendorApplication.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const approve = asyncHandler(async (req, res) => {
  const app = await VendorApplication.findById(req.params.id);
  if (!app) {
    const err = new Error('Application not found');
    err.statusCode = 404;
    throw err;
  }
  app.status = 'approved';
  await app.save();
  const slug = await uniqueSlug(Vendor, app.businessName);
  const vendor = await Vendor.create({
    name: app.businessName,
    slug,
    category: app.category,
    city: app.city,
    description: app.description,
    images: app.image?.url ? [app.image] : [],
    startingPrice: 0,
    phone: app.phone,
    email: app.email,
    featured: false,
    active: true,
  });
  res.json({ application: app, vendor });
});

const reject = asyncHandler(async (req, res) => {
  const app = await VendorApplication.findById(req.params.id);
  if (!app) {
    const err = new Error('Application not found');
    err.statusCode = 404;
    throw err;
  }
  app.status = 'rejected';
  await app.save();
  res.json(app);
});

module.exports = { create, listAdmin, approve, reject };

const Enquiry = require('../models/Enquiry');
const asyncHandler = require('../utils/asyncHandler');
const { paginate, paged } = require('../utils/paginate');

const create = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.create({
    ...req.body,
    user: req.user?._id,
  });
  res.status(201).json(enquiry);
});

const mine = asyncHandler(async (req, res) => {
  const items = await Enquiry.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(items);
});

const listAdmin = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.kind) filter.kind = req.query.kind;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) {
    filter.$or = [
      { name: new RegExp(req.query.q, 'i') },
      { email: new RegExp(req.query.q, 'i') },
      { targetName: new RegExp(req.query.q, 'i') },
    ];
  }
  const [items, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Enquiry.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const updateStatus = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  if (!enquiry) {
    const err = new Error('Enquiry not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(enquiry);
});

const remove = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) {
    const err = new Error('Enquiry not found');
    err.statusCode = 404;
    throw err;
  }
  res.json({ message: 'Enquiry deleted' });
});

module.exports = { create, mine, listAdmin, updateStatus, remove };

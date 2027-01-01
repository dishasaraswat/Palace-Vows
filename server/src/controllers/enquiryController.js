const Enquiry = require('../models/Enquiry');
const asyncHandler = require('../utils/asyncHandler');
const { paginate, paged } = require('../utils/paginate');
const { validateLeadContact } = require('../utils/validators');

const create = asyncHandler(async (req, res) => {
  const { kind, targetId, targetName, name, phone, email } = req.body;
  const check = validateLeadContact({ name, phone, email });
  if (!check.valid) {
    const err = new Error(check.firstMessage);
    err.statusCode = 400;
    err.errors = check.errors;
    throw err;
  }
  if (kind !== 'consultation' && !targetId) {
    const err = new Error('Target venue/vendor is required');
    err.statusCode = 400;
    throw err;
  }
  const enquiry = await Enquiry.create({
    ...req.body,
    name: String(name).trim(),
    phone: String(phone).trim(),
    email: String(email).trim(),
    targetName: targetName || (kind === 'consultation' ? 'Wedding Consultation' : ''),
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
  if (req.query.source) filter.source = req.query.source;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) {
    filter.$or = [
      { name: new RegExp(req.query.q, 'i') },
      { email: new RegExp(req.query.q, 'i') },
      { targetName: new RegExp(req.query.q, 'i') },
      { source: new RegExp(req.query.q, 'i') },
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

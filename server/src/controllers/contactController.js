const ContactMessage = require('../models/ContactMessage');
const asyncHandler = require('../utils/asyncHandler');
const { paginate, paged } = require('../utils/paginate');

const create = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.create({
    ...req.body,
    user: req.user?._id,
  });
  res.status(201).json(msg);
});

const listAdmin = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.q) {
    filter.$or = [
      { name: new RegExp(req.query.q, 'i') },
      { email: new RegExp(req.query.q, 'i') },
      { subject: new RegExp(req.query.q, 'i') },
    ];
  }
  const [items, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ContactMessage.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const markRead = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndUpdate(
    req.params.id,
    { read: true },
    { new: true }
  );
  if (!msg) {
    const err = new Error('Message not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(msg);
});

const remove = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!msg) {
    const err = new Error('Message not found');
    err.statusCode = 404;
    throw err;
  }
  res.json({ message: 'Deleted' });
});

module.exports = { create, listAdmin, markRead, remove };

const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { paginate, paged } = require('../utils/paginate');

const listAdmin = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = { role: 'user' };
  if (req.query.q) {
    filter.$or = [
      { name: new RegExp(req.query.q, 'i') },
      { email: new RegExp(req.query.q, 'i') },
    ];
  }
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const toggleBlock = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }
  if (user.role === 'admin') {
    const err = new Error('Cannot block admin');
    err.statusCode = 400;
    throw err;
  }
  user.blocked = !user.blocked;
  await user.save();
  res.json(user);
});

module.exports = { listAdmin, toggleBlock };

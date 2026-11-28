const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) {
      const err = new Error('Not authorized');
      err.statusCode = 401;
      throw err;
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) {
      const err = new Error('Not authorized');
      err.statusCode = 401;
      throw err;
    }
    if (user.blocked) {
      const err = new Error('Account is blocked');
      err.statusCode = 401;
      throw err;
    }
    req.user = user;
    next();
  } catch (err) {
    err.statusCode = err.statusCode || 401;
    err.message = err.statusCode === 401 ? err.message || 'Not authorized' : 'Not authorized';
    next(err);
  }
}

function adminOnly(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    const err = new Error('Admin access required');
    err.statusCode = 403;
    return next(err);
  }
  next();
}

function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    User.findById(decoded.id)
      .then((user) => {
        if (user && !user.blocked) req.user = user;
        next();
      })
      .catch(() => next());
  } catch {
    next();
  }
}

module.exports = { protect, adminOnly, optionalAuth };

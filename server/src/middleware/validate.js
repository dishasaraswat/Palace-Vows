const { validationResult } = require('express-validator');

function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const err = new Error('Validation failed');
  err.statusCode = 400;
  err.errors = result.array();
  next(err);
}

module.exports = validate;

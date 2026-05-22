const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

// Runs after validator chains; short-circuits if errors found
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors
      .array()
      .map((e) => e.msg)
      .join(', ');
    return next(new AppError(message, 400));
  }
  next();
};

module.exports = validate;

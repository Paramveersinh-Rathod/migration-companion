// utils/asyncHandler.js
// Wraps async route handlers so errors are automatically passed to next().
// Keeps controllers clean - no repetitive try/catch blocks everywhere.

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;

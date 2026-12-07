// catchAsync.js
// Wraps an async controller so any rejected promise is forwarded
// to the global error handling middleware instead of crashing the app.

module.exports = (fn) => (req, res, next) => {
  fn(req, res, next).catch(next);
};

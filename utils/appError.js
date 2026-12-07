// appError.js
// Central application error class (Practical 5 - Error Handling In Express)
// Operational errors: problems we can predict and handle in advance
// (bad requests, missing users, invalid tokens, ...)

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;

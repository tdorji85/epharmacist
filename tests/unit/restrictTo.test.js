// tests/unit/restrictTo.test.js
// Practical 10: Unit tests for restrictTo middleware

const authController = require('../../controllers/authController');

// Mock AppError
jest.mock('../../utils/appError', () => {
  return class AppError extends Error {
    constructor(message, statusCode) {
      super(message);
      this.statusCode = statusCode;
      this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
      this.isOperational = true;
    }
  };
});

describe('restrictTo middleware', () => {
  let middleware;

  beforeEach(() => {
    middleware = authController.restrictTo('sme');
  });

  test('allows SME user to proceed', () => {
    const req = { user: { role: 'sme' } };
    const next = jest.fn();

    middleware(req, {}, next);

    expect(next).toHaveBeenCalledWith();
  });

  test('blocks regular user with 403 error', () => {
    const req = { user: { role: 'user' } };
    const next = jest.fn();

    middleware(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0];
    expect(error.message).toBe('You do not have permission to perform this action');
    expect(error.statusCode).toBe(403);
  });

  test('blocks admin user (not in allowed list)', () => {
    const req = { user: { role: 'admin' } };
    const next = jest.fn();

    middleware(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(403);
  });

  test('blocks request when user is not logged in', () => {
    const req = {};
    const next = jest.fn();

    middleware(req, {}, next);

    expect(next).toHaveBeenCalledTimes(1);
    const error = next.mock.calls[0][0];
    expect(error.message).toBe('You do not have permission to perform this action');
    expect(error.statusCode).toBe(403);
  });

  test('restrictTo works with multiple roles', () => {
    const multiRoleMiddleware = authController.restrictTo('sme', 'admin');

    const adminReq = { user: { role: 'admin' } };
    const userReq = { user: { role: 'user' } };
    const nextAdmin = jest.fn();
    const nextUser = jest.fn();

    multiRoleMiddleware(adminReq, {}, nextAdmin);
    multiRoleMiddleware(userReq, {}, nextUser);

    expect(nextAdmin).toHaveBeenCalledWith();
    expect(nextUser).toHaveBeenCalledTimes(1);
    const error = nextUser.mock.calls[0][0];
    expect(error.statusCode).toBe(403);
  });
});
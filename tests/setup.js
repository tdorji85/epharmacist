// tests/setup.js
// Practical 10: Test environment variables
// These are used by Jest instead of real config.env so tests never touch secrets.

module.exports = async function setupTestEnv() {
  // These are used by the app
  process.env.JWT_SECRET = 'test-secret-key-for-jest-testing-min-32-characters';
  process.env.JWT_EXPIRES_IN = '1d';
  process.env.JWT_COOKIE_EXPIRES_IN = '1';
  process.env.NODE_ENV = 'test';
  process.env.PORT = '4001';
  process.env.DATABASE_LOCAL = 'mongodb://127.0.0.1:27017/epharmacist_test';
};

module.exports.teardownTestEnv = async function teardownTestEnv() {
  // Cleanup if needed
};
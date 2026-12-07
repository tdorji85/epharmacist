// tests/helpers.js
// Practical 10: Helper functions for tests
// - tokenFor(id) signs a real JWT with the test secret
// - validNews() returns a news object that satisfies schema rules

const jwt = require('jsonwebtoken');

// Creates a JWT for a given user id (used in tests to simulate auth)
exports.tokenFor = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

// Returns a valid news object for testing
exports.validNews = (overrides = {}) => ({
  title: 'Monkeypox Outbreak Update',
  description: 'New outbreak reported near Thimphu',
  content:
    'Health authorities have reported a new monkeypox outbreak. Residents should take precautions.',
  imageCover: 'news/monkeypox.jpg',
  isPublished: true,
  ...overrides,
});
// tests/integration/newsRoutes.test.js
// Practical 10: Integration tests for news routes
// Tests routes, protect, restrictTo, and controller together via Supertest
// The models are mocked so MongoDB is never touched (except for DB sync tests).

// Set up test environment variables BEFORE any imports
process.env.JWT_SECRET = 'test-secret-key-for-jest-testing-min-32-characters';
process.env.JWT_EXPIRES_IN = '1d';
process.env.JWT_COOKIE_EXPIRES_IN = '1';
process.env.NODE_ENV = 'test';
process.env.PORT = '4001';

const request = require('supertest');
const express = require('express');

// Mock the model
jest.mock('../../models/newsModel', () => ({
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));

// Mock User model for auth tests
jest.mock('../../models/userModel', () => ({
  findById: jest.fn(),
}));

const newsFeedsController = require('../../controllers/newsFeedsController');
const authController = require('../../controllers/authController');
const newsRoutes = require('../../routes/newsRoutes');
const errorController = require('../../controllers/errorController');
const User = require('../../models/userModel');
const { tokenFor, validNews } = require('../helpers');

// Create a minimal app for testing (routes + global error handler, like app.js)
const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/v1/news', newsRoutes);
  app.all('*', (req, res, next) => {
    next(new Error(`Can't find ${req.originalUrl} on this server!`));
  });
  app.use(errorController);
  return app;
};

describe('News Routes Integration Tests', () => {
  let app;
  let NewsFeed;

  beforeAll(() => {
    app = createTestApp();
    NewsFeed = require('../../models/newsModel');
  });

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock a valid user for protect middleware
    User.findById.mockResolvedValue({
      _id: 'sme_user_id',
      name: 'Test SME',
      role: 'sme',
      password: 'hashedpassword',
    });
  });

  // US-1: Visitor can read news without logging in
  describe('US-1: Visitor can read news', () => {
    test('GET /api/v1/news returns 200 with news list', async () => {
      const mockNews = [{ title: 'A' }, { title: 'B' }];
      NewsFeed.find.mockResolvedValue(mockNews);

      const res = await request(app).get('/api/v1/news');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
      expect(res.body.data.news).toEqual(mockNews);
    });

    test('GET /api/v1/news/:id returns 200 with single news by id', async () => {
      const mockNews = { title: 'Test News' };
      NewsFeed.findOne.mockResolvedValue(mockNews);

      const res = await request(app).get('/api/v1/news/123');

      expect(res.status).toBe(200);
      expect(res.body.data.news).toEqual(mockNews);
    });

    test('GET /api/v1/news/:id returns 404 if not found', async () => {
      NewsFeed.findOne.mockResolvedValue(null);

      const res = await request(app).get('/api/v1/news/nonexistent');

      expect(res.status).toBe(404);
    });
  });

  // US-2: Only SME can post news
  describe('US-2: Only SME can post news', () => {
    test('SME with valid token gets 201 when creating news', async () => {
      const smeToken = tokenFor('sme_user_id');
      const createdNews = { ...validNews(), _id: 'n1' };
      NewsFeed.create.mockResolvedValue(createdNews);

      const res = await request(app)
        .post('/api/v1/news')
        .set('Authorization', `Bearer ${smeToken}`)
        .send(validNews());

      expect(res.status).toBe(201);
      expect(res.body.status).toBe('success');
    });

    test('User (non SME) gets 403 when trying to post news', async () => {
      // Reset User.findById to return a regular user
      User.findById.mockResolvedValue({
        _id: 'regular_user_id',
        name: 'Regular User',
        role: 'user',
        password: 'hashedpassword',
      });

      const userToken = tokenFor('regular_user_id');

      const res = await request(app)
        .post('/api/v1/news')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validNews());

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('permission');
    });

    test('No token returns 401 for POST', async () => {
      const res = await request(app).post('/api/v1/news').send(validNews());

      expect(res.status).toBe(401);
    });

    // Defect D-5 (Lab 10): a tampered token must return 401, not 500
    test('Tampered token returns 401 for POST (defect D-5)', async () => {
      const tamperedToken = `${tokenFor('sme_user_id')}x`; // corrupted signature

      const res = await request(app)
        .post('/api/v1/news')
        .set('Authorization', `Bearer ${tamperedToken}`)
        .send(validNews());

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('log in');
    });
  });

  // US-3: SME can edit and delete
  describe('US-3: SME can edit and delete news', () => {
    test('SME PATCH returns 200 with updated news', async () => {
      const smeToken = tokenFor('sme_user_id');
      const updatedNews = { title: 'Updated Title' };
      NewsFeed.findByIdAndUpdate.mockResolvedValue(updatedNews);

      const res = await request(app)
        .patch('/api/v1/news/123')
        .set('Authorization', `Bearer ${smeToken}`)
        .send({ title: 'Updated Title' });

      expect(res.status).toBe(200);
      expect(res.body.data.news).toEqual(updatedNews);
    });

    test('SME DELETE returns 200', async () => {
      const smeToken = tokenFor('sme_user_id');
      NewsFeed.findByIdAndDelete.mockResolvedValue({ title: 'Deleted' });

      const res = await request(app)
        .delete('/api/v1/news/123')
        .set('Authorization', `Bearer ${smeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('success');
    });

    test('DELETE returns 404 when news not found', async () => {
      const smeToken = tokenFor('sme_user_id');
      NewsFeed.findByIdAndDelete.mockResolvedValue(null);

      const res = await request(app)
        .delete('/api/v1/news/nonexistent')
        .set('Authorization', `Bearer ${smeToken}`);

      expect(res.status).toBe(404);
    });
  });

  // Test that protected routes require authentication
  test('protect middleware properly sets req.user', async () => {
    const token = tokenFor('user_123');

    const res = await request(app)
      .post('/api/v1/news')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Test',
        description: '1234567890',
        content: 'Content',
        imageCover: 'img.jpg',
      });

    // This should pass because User.findById is mocked above
    expect(User.findById).toHaveBeenCalled();
  });
});
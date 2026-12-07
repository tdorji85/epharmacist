// tests/unit/newsFeedsController.test.js
// Practical 10: Unit tests for newsFeedsController
// Tests run against mocked NewsFeed model, never touching MongoDB.

// Mock the model
jest.mock('../../models/newsModel', () => ({
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
}));

const newsFeedsController = require('../../controllers/newsFeedsController');
const NewsFeed = require('../../models/newsModel');
const { validNews } = require('../helpers');

// Mock async error wrapper
jest.mock('../../utils/catchAsync', () => (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
});

// Helper to create mock response object
const mockRes = () => {
  const res = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
};

describe('newsFeedsController', () => {
  let res;

  beforeEach(() => {
    res = mockRes();
    jest.clearAllMocks();
  });

  describe('getAllNews', () => {
    test('returns 200 with all published news', async () => {
      const mockNews = [{ title: 'A' }, { title: 'B' }];
      NewsFeed.find.mockResolvedValue(mockNews);

      const req = {};
      await newsFeedsController.getAllNews(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        results: 2,
        data: { news: mockNews },
      });
    });

    test('returns empty array when no news', async () => {
      NewsFeed.find.mockResolvedValue([]);

      const req = {};
      await newsFeedsController.getAllNews(req, res);

      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        results: 0,
        data: { news: [] },
      });
    });
  });

  describe('getNews', () => {
    test('returns 200 with news by id', async () => {
      const mockNews = { title: 'Test News' };
      NewsFeed.findOne.mockResolvedValue(mockNews);

      const req = { params: { id: '123' } };
      await newsFeedsController.getNews(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: { news: mockNews },
      });
    });

    test('returns 404 when news not found', async () => {
      NewsFeed.findOne.mockResolvedValue(null);

      const req = { params: { id: 'nonexistent' } };
      const next = jest.fn();

      await newsFeedsController.getNews(req, res, next);

      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error.message).toBe('No news found with that ID');
      expect(error.statusCode).toBe(404);
    });
  });

  describe('createNews', () => {
    test('creates news with user attached', async () => {
      const createdNews = { ...validNews(), _id: 'n1' };
      NewsFeed.create.mockResolvedValue(createdNews);

      const req = {
        body: validNews(),
        user: { id: 'u1', name: 'Test User' },
      };
      await newsFeedsController.createNews(req, res);

      expect(NewsFeed.create).toHaveBeenCalledWith({
        ...validNews(),
        user: 'u1',
        publishedBy: 'Test User',
      });
      expect(res.status).toHaveBeenCalledWith(201);
    });
  });

  describe('updateNews', () => {
    test('updates news and returns updated document', async () => {
      const updatedNews = { title: 'Updated Title' };
      NewsFeed.findByIdAndUpdate.mockResolvedValue(updatedNews);

      const req = { params: { id: '123' }, body: { title: 'Updated Title' } };
      await newsFeedsController.updateNews(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: { news: updatedNews },
      });
    });

    test('returns 404 when news to update not found', async () => {
      NewsFeed.findByIdAndUpdate.mockResolvedValue(null);

      const req = { params: { id: 'nonexistent' }, body: { title: 'New' } };
      const next = jest.fn();

      await newsFeedsController.updateNews(req, res, next);

      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error.message).toBe('No news found with that ID');
      expect(error.statusCode).toBe(404);
    });
  });

  describe('deleteNews', () => {
    test('deletes news and returns success', async () => {
      NewsFeed.findByIdAndDelete.mockResolvedValue({ title: 'Deleted' });

      const req = { params: { id: '123' } };
      await newsFeedsController.deleteNews(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: 'success',
        data: null,
      });
    });

    test('returns 404 when news to delete not found', async () => {
      NewsFeed.findByIdAndDelete.mockResolvedValue(null);

      const req = { params: { id: 'nonexistent' } };
      const next = jest.fn();

      await newsFeedsController.deleteNews(req, res, next);

      expect(next).toHaveBeenCalled();
      const error = next.mock.calls[0][0];
      expect(error.message).toBe('No news found with that ID');
      expect(error.statusCode).toBe(404);
    });
  });
});
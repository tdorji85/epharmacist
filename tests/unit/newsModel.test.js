// tests/unit/newsModel.test.js
// Practical 10: Unit and integration tests for NewsFeed model validation
// Uses mongodb-memory-server for in-memory database

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const NewsFeed = require('../../models/newsModel');
const User = require('../../models/userModel');

describe('NewsModel Schema Validation', () => {
  let mongoServer;

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await NewsFeed.deleteMany({});
    await User.deleteMany({});
  });

  test('valid news passes validation', async () => {
    const news = new NewsFeed({
      title: 'Health Alert',
      description: 'Test news description 12345',
      content: 'Some content here',
      imageCover: 'news/test.jpg',
      user: new mongoose.Types.ObjectId(),
    });
    await expect(news.validate()).resolves.toBeUndefined();
  });

  test('title is required', async () => {
    const news = new NewsFeed({
      description: 'Test description 12345',
      content: 'Content',
      imageCover: 'news/test.jpg',
      user: new mongoose.Types.ObjectId(),
    });
    const err = await news.validate().catch((e) => e);
    expect(err.errors.title).toBeDefined();
  });

  test('description passes at exactly 10 characters', async () => {
    const news = new NewsFeed({
      title: 'Test',
      description: '1234567890',
      content: 'Content',
      imageCover: 'news/test.jpg',
      user: new mongoose.Types.ObjectId(),
    });
    await expect(news.validate()).resolves.toBeUndefined();
  });

  test('description fails if less than 10 characters', async () => {
    const news = new NewsFeed({
      title: 'Test',
      description: '123456789',
      content: 'Content',
      imageCover: 'news/test.jpg',
      user: new mongoose.Types.ObjectId(),
    });
    const err = await news.validate().catch((e) => e);
    expect(err.errors.description).toBeDefined();
  });

  test('description fails if more than 30 characters', async () => {
    const news = new NewsFeed({
      title: 'Test',
      description:
        'This description is way too long for the field limit.',
      content: 'Content',
      imageCover: 'news/test.jpg',
      user: new mongoose.Types.ObjectId(),
    });
    const err = await news.validate().catch((e) => e);
    expect(err.errors.description).toBeDefined();
  });

  test('content is required', async () => {
    const news = new NewsFeed({
      title: 'Test',
      description: 'Valid description here',
      imageCover: 'news/test.jpg',
      user: new mongoose.Types.ObjectId(),
    });
    const err = await news.validate().catch((e) => e);
    expect(err.errors.content).toBeDefined();
  });

  test('imageCover is required', async () => {
    const news = new NewsFeed({
      title: 'Test',
      description: 'Valid description here',
      content: 'Content',
      user: new mongoose.Types.ObjectId(),
    });
    const err = await news.validate().catch((e) => e);
    expect(err.errors.imageCover).toBeDefined();
  });

  test('user reference is required', async () => {
    const news = new NewsFeed({
      title: 'Test',
      description: 'Valid description here',
      content: 'Content',
      imageCover: 'news/test.jpg',
    });
    const err = await news.validate().catch((e) => e);
    expect(err.errors.user).toBeDefined();
  });

  test('isPublished defaults to false', async () => {
    const news = new NewsFeed({
      title: 'Test',
      description: 'Valid description here',
      content: 'Content',
      imageCover: 'news/test.jpg',
      user: new mongoose.Types.ObjectId(),
    });
    expect(news.isPublished).toBe(false);
  });

  test('publishedAt defaults to the current time (defect D-6: not schema-load time)', async () => {
    const before = Date.now() - 1000; // 1 second tolerance
    const news = await NewsFeed.create({
      title: 'Test',
      description: 'Valid description here',
      content: 'Content',
      imageCover: 'news/test.jpg',
      user: new mongoose.Types.ObjectId(),
    });
    expect(news.publishedAt).toBeInstanceOf(Date);
    expect(news.publishedAt.getTime()).toBeGreaterThanOrEqual(before);
  });
});

// ---------------------------------------------------------------------------
// Query middleware: the pre(/^find/) populate hook only runs against a real
// database, so these tests use the local MongoDB (epharmacist_test).
// ---------------------------------------------------------------------------
describe('NewsModel query middleware (populate user)', () => {
  let testUser;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
    }
  });

  beforeEach(async () => {
    await NewsFeed.deleteMany({});
    await User.deleteMany({});
    testUser = await User.create({
      name: 'SME Reporter',
      email: 'sme@test.com',
      password: 'passw0rd123',
      passwordConfirm: 'passw0rd123',
      role: 'sme',
    });
  });

  test('find() populates the user name on every news document', async () => {
    await NewsFeed.create({
      title: 'Health Alert',
      description: 'Flu cases rising in Thimphu',
      content: 'Take precautions during flu season.',
      imageCover: 'news/flu.jpg',
      user: testUser._id,
    });

    const news = await NewsFeed.find();

    expect(news).toHaveLength(1);
    expect(news[0].user.name).toBe('SME Reporter');
  });

  test('findOne() populates the user as well', async () => {
    await NewsFeed.create({
      title: 'Outbreak News',
      description: 'Dengue alert in Phuentsholing',
      content: 'Avoid stagnant water around your home.',
      imageCover: 'news/dengue.jpg',
      user: testUser._id,
    });

    const news = await NewsFeed.findOne({ title: 'Outbreak News' });

    expect(news.user.name).toBe('SME Reporter');
    expect(news.user._id.toString()).toBe(testUser._id.toString());
  });
});
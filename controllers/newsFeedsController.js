// newsFeedsController.js
// Practical 9: CRUD operations for News Feeds

const NewsFeed = require('../models/newsModel');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/appError');

// GET /api/v1/news - All users can read news
exports.getAllNews = catchAsync(async (req, res, next) => {
  const news = await NewsFeed.find({ isPublished: true });

  res.status(200).json({
    status: 'success',
    results: news.length,
    data: {
      news,
    },
  });
});

// GET /api/v1/news/:id - Get a single publishable news
exports.getNews = catchAsync(async (req, res, next) => {
  const news = await NewsFeed.findOne({
    _id: req.params.id,
    isPublished: true,
  });

  if (!news) {
    return next(new AppError('No news found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      news,
    },
  });
});

// POST /api/v1/news - Only SME can post
exports.createNews = catchAsync(async (req, res, next) => {
  // Attach user and publishedBy from the authenticated user
  const news = await NewsFeed.create({
    ...req.body,
    user: req.user.id,
    publishedBy: req.user.name,
  });

  res.status(201).json({
    status: 'success',
    data: {
      news,
    },
  });
});

// PATCH /api/v1/news/:id - Only SME can update
exports.updateNews = catchAsync(async (req, res, next) => {
  const news = await NewsFeed.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!news) {
    return next(new AppError('No news found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      news,
    },
  });
});

// DELETE /api/v1/news/:id - Only SME can delete
exports.deleteNews = catchAsync(async (req, res, next) => {
  const news = await NewsFeed.findByIdAndDelete(req.params.id);

  if (!news) {
    return next(new AppError('No news found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: null,
  });
});
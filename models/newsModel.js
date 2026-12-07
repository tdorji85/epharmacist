// newsModel.js
// Practical 9: News Feeds Feature (PBI 3)

const mongoose = require('mongoose');
const validators = require('validator');

const newsFeedsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'News title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'News description is required'],
      trim: true,
      minLength: [10, 'Description must be at least 10 characters'],
      maxLength: [30, 'Description must be at most 30 characters'],
    },
    publishedAt: {
      type: Date,
      default: Date.now, // defect fix (D-6): Date.now() froze the timestamp at schema load
    },
    content: {
      type: String,
      required: [true, 'News content is required'],
      trim: true,
    },
    imageCover: {
      type: String,
      required: [true, 'News must have a cover image'],
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    publishedBy: {
      type: String,
    },
    // SME: Subject Matter Expert
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'News must belong to a user'],
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Populate the user's name when fetching news
newsFeedsSchema.pre(/^find/, function (next) {
  this.populate({
    path: 'user',
    select: 'name email role',
  });
  next();
});

const NewsFeed = mongoose.model('NewsFeed', newsFeedsSchema);

module.exports = NewsFeed;

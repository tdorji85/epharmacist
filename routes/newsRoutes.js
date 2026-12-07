// newsRoutes.js
// Practical 9: Routes for News Feeds feature

const express = require('express');
const newsFeedsController = require('../controllers/newsFeedsController');
const authController = require('../controllers/authController');

const router = express.Router();

// Public routes - anyone can read news
router
  .route('/')
  .get(newsFeedsController.getAllNews)
  .post(
    authController.protect,
    authController.restrictTo('sme'),
    newsFeedsController.createNews
  );

router
  .route('/:id')
  .get(newsFeedsController.getNews)
  .patch(
    authController.protect,
    authController.restrictTo('sme'),
    newsFeedsController.updateNews
  )
  .delete(
    authController.protect,
    authController.restrictTo('sme'),
    newsFeedsController.deleteNews
  );

module.exports = router;
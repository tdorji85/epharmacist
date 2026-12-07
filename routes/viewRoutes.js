// viewRoutes.js
// Routes that serve the html pages (Practical 5)

const express = require('express');
const viewsController = require('../controllers/viewsController');
const authController = require('../controllers/authController');

const router = express.Router();

router.get('/', viewsController.getOverview);
router.get('/login', viewsController.getLoginForm);
router.get('/signup', viewsController.getSignupForm);

// Protected: only logged in users can reach the profile page
router.get('/me', authController.protect, viewsController.getProfile);

module.exports = router;

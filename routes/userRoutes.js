// userRoutes.js
// API endpoints for user resources (Practical 4 - Setting up the routes)

const express = require('express');
const userController = require('../controllers/userController');
const authController = require('../controllers/authController');

const router = express.Router();

// Signup / login / logout (Practical 5 & 6)
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.get('/logout', authController.logout);

// All routes after this point are protected
router.use(authController.protect);

// Updating the current user (Practical 7)
router.patch('/updateMyPassword', authController.updateMyPassword);
router.patch(
  '/updateMe',
  userController.uploadUserPhoto,
  userController.updateMe
);
router.get('/me', userController.getMe, userController.getUser);

// CRUD
router.route('/').get(userController.getAllUsers).post(userController.createUser);
router
  .route('/:id')
  .get(userController.getUser)
  .patch(userController.updateUser)
  .delete(userController.deleteUser);

module.exports = router;

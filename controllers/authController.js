// authController.js
// Authentication & Authorization with JSON Web Tokens (Practical 5 & 6)
// + Authorization / protecting routes / updating password (Practical 7)

const { promisify } = require('util');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// signToken creates a JWT using the user id as the payload
exports.signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

// createSendToken attaches the JWT as an httpOnly cookie and returns the user
const createSendToken = (user, statusCode, res) => {
  const token = exports.signToken(user._id);

  const cookieOptions = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRES_IN * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
  };

  res.cookie('jwt', token, cookieOptions);

  // We do not want to send the password
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user,
    },
  });
};

// ---------------------------------------------------------------------------
// Signup
// ---------------------------------------------------------------------------
exports.signup = catchAsync(async (req, res, next) => {
  const newUser = await User.create({
    name: req.body.name,
    email: req.body.email,
    role: req.body.role,
    password: req.body.password,
    passwordConfirm: req.body.passwordConfirm,
  });

  createSendToken(newUser, 201, res);
});

// ---------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------
exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // 1) Check that email and password exist
  if (!email || !password) {
    return next(new AppError('Please provide email and password!', 400));
  }

  // 2) Check that the user exists
  const user = await User.findOne({ email }).select('+password');

  // 3) Check that the password is correct.
  // We combine the checks so we don't give an attacker hints about
  // whether the email or the password was wrong.
  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new AppError('Incorrect email or password', 401));
  }

  // 4) If everything is ok, send a token to the client
  createSendToken(user, 200, res);
});

// ---------------------------------------------------------------------------
// Logout: reset the cookie so the browser stops sending the token
// ---------------------------------------------------------------------------
exports.logout = (req, res) => {
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({ status: 'success' });
};

// ---------------------------------------------------------------------------
// updateMyPassword (Practical 7)
// Only for logged in users, and they must confirm the current password.
// ---------------------------------------------------------------------------
exports.updateMyPassword = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('+password');

  // 1) Check that the current password is correct
  if (
    !(await user.correctPassword(req.body.passwordCurrent, user.password))
  ) {
    return next(new AppError('Your current password is wrong.', 401));
  }

  // 2) Update the user's password
  user.password = req.body.password;
  user.passwordConfirm = req.body.passwordConfirm;
  await user.save();

  // 3) Log the user out again and log them in with a new token
  createSendToken(user, 200, res);
});

// ---------------------------------------------------------------------------
// Authorization: protect middleware (Practical 7)
// Allows logged in users to access protected routes.
// ---------------------------------------------------------------------------
exports.protect = catchAsync(async (req, res, next) => {
  // 1) Check if we have a token: Bearer token in header OR cookie
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  }

  // 1b) Check that the token exists
  if (!token) {
    return next(
      new AppError('You are not logged in! Please log in to get access.', 401)
    );
  }

  // 2) Verify token (check it wasn't manipulated / hasn't expired)
  // Defect D-5 fix: jwt.verify throws JsonWebTokenError / TokenExpiredError.
  // catchAsync used to turn those into a 500 "Something went very wrong!".
  // A bad token is a client problem, so we catch it here and send 401.
  let decoded;
  try {
    decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  } catch (err) {
    return next(new AppError('Invalid token. Please log in again!', 401));
  }

  // 3) Check if user still exists
  const currentUser = await User.findById(decoded.id);
  if (!currentUser) {
    return next(
      new AppError('The user belonging to this token no longer exists.', 401)
    );
  }

  // Grant access
  req.user = currentUser;
  res.locals.user = currentUser;
  next();
});

// ---------------------------------------------------------------------------
// restrictTo: Authorization - only allow certain roles to access routes
// Practical 9: Only 'sme' can create/update/delete news
// ---------------------------------------------------------------------------
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    // If roles are not provided or user is not logged in, reject
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action', 403)
      );
    }
    next();
  };
};

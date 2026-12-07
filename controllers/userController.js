// userController.js
// CRUD API for users (Practical 4)
// + updateMe / image uploads with Multer (Practical 7)

const multer = require('multer');
const User = require('../models/userModel');
const AppError = require('../utils/appError');
const catchAsync = require('../utils/catchAsync');

// ---------------------------------------------------------------------------
// Multer configuration (Practical 7 - Image Uploads)
// ---------------------------------------------------------------------------
const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'views/img/users');
  },
  filename: (req, file, cb) => {
    // user-<userId>-<timestamp>.<ext>
    const ext = file.mimetype.split('/')[1];
    cb(null, `user-${req.user ? req.user.id : 'unknown'}-${Date.now()}.${ext}`);
  },
});

const multerFilter = (req, file, cb) => {
  // Only allow image files to be uploaded onto our server
  if (file.mimetype.startsWith('image')) {
    cb(null, true);
  } else {
    cb(new AppError('Not an image! Please upload only images.', 400), false);
  }
};

const upload = multer({
  storage: multerStorage,
  fileFilter: multerFilter,
});

exports.uploadUserPhoto = upload.single('photo');

// ---------------------------------------------------------------------------
// Helper: keep only the allowed fields from an object
// ---------------------------------------------------------------------------
const filterObj = (obj, ...allowedFields) => {
  const newObj = {};
  Object.keys(obj).forEach((el) => {
    if (allowedFields.includes(el)) newObj[el] = obj[el];
  });
  return newObj;
};

// ---------------------------------------------------------------------------
// CRUD (Practical 4)
// ---------------------------------------------------------------------------
exports.getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find();

  // Send response
  res.status(200).json({
    status: 'success',
    results: users.length,
    data: {
      users,
    },
  });
});

exports.createUser = catchAsync(async (req, res, next) => {
  const newUser = await User.create(req.body);

  res.status(201).json({
    status: 'success',
    data: {
      user: newUser,
    },
  });
});

exports.getUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new AppError('No user found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user,
    },
  });
});

// Do NOT update the password with this!
exports.updateUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    return next(new AppError('No user found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      user,
    },
  });
});

exports.deleteUser = catchAsync(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    return next(new AppError('No user found with that ID', 404));
  }

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// ---------------------------------------------------------------------------
// getMe middleware: the id comes from the logged in user (Practical 7)
// ---------------------------------------------------------------------------
exports.getMe = (req, res, next) => {
  req.params.id = req.user.id;
  next();
};

// ---------------------------------------------------------------------------
// updateMe: allow the currently logged in user to update his/her data
// (Practical 7 - Updating the Current User: Data [API])
// ---------------------------------------------------------------------------
exports.updateMe = catchAsync(async (req, res, next) => {
  // 1) Create error if user tries to update the password data
  if (req.body.password || req.body.passwordConfirm) {
    return next(
      new AppError(
        'This route is not for password updates. Please use /updateMyPassword.',
        400
      )
    );
  }

  // 2) Filter out unwanted field names that are not allowed to be updated
  const filteredBody = filterObj(req.body, 'name', 'email');

  // 3) If a photo was uploaded, store its filename in the database
  if (req.file) filteredBody.photo = req.file.filename;

  // The front-end also posts userId (taken from the cookie) - fall back to it
  const userId = (req.user && req.user.id) || req.body.userId;
  if (!userId) {
    return next(new AppError('You are not logged in! Please log in again.', 401));
  }

  // 4) Update the user document
  const updatedUser = await User.findByIdAndUpdate(userId, filteredBody, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    status: 'success',
    data: {
      user: updatedUser,
    },
  });
});

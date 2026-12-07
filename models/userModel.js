// userModel.js
// PBI 1 - Account SignUp: "Create User Models with roles"
// + password validation & encryption (Practical 4 & 5)

const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');

// Schemas outline what our documents will look like
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please tell us your name!'],
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, 'Please provide a valid email address'],
  },
  // Roles used across the app: user (patient/care-giver), pharmacist, sme, admin
  role: {
    type: String,
    enum: ['user', 'pharmacist', 'sme', 'admin'],
    default: 'user',
  },
  photo: {
    type: String,
    default: 'default.jpg',
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [8, 'A password must have at least 8 characters'],
    select: false, // never send the password back to the client
  },
  passwordConfirm: {
    type: String,
    required: [true, 'Please confirm your password'],
    validate: {
      // This only works on CREATE and SAVE (not on update)
      validator: function (el) {
        return el === this.password;
      },
      message: 'Passwords are not the same!',
    },
  },
  passwordChangedAt: Date,
});

// ---------------------------------------------------------------------------
// Encrypt the password in the database to secure it against attacks.
// The pre 'save' middleware runs between receiving the data and
// persisting it to the database.
// ---------------------------------------------------------------------------
userSchema.pre('save', async function (next) {
  // Only run this function if the password was actually modified
  if (!this.isModified('password')) return next();

  // Hash the password with cost of 12
  this.password = await bcrypt.hash(this.password, 12);

  // Delete the passwordConfirm field - we only needed it for validation
  this.passwordConfirm = undefined;
  next();
});

// NOTE: pre 'save' is NOT invoked on updates (findOneAndUpdate),
// so hash the password on updates as well (Practical 4 v1.1 change log)
userSchema.pre('findOneAndUpdate', async function (next) {
  const update = this.getUpdate();
  if (
    update &&
    update.password !== '' &&
    update.password !== undefined &&
    update.password === update.passwordConfirm
  ) {
    // Hash the password with cost of 12
    this.getUpdate().password = await bcrypt.hash(update.password, 12);

    // Delete passwordConfirm field
    update.passwordConfirm = undefined;
  }
  next();
});

// ---------------------------------------------------------------------------
// Instance method: available on all user documents.
// Compares the plain candidate password with the hashed one.
// We cannot compare them manually - bcrypt.compare is the only way.
// ---------------------------------------------------------------------------
userSchema.methods.correctPassword = async function (
  candidatePassword,
  userPassword
) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

userSchema.methods.changedPasswordAfter = function (JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10
    );
    return JWTTimestamp < changedTimestamp;
  }
  // False means NOT changed
  return false;
};

const User = mongoose.model('User', userSchema);

module.exports = User;

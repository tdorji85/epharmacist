// viewsController.js
// Serves the html pages of the website (Practical 5 - Building the
// Dashboard, Login Screen and Sign Up Screen)

const path = require('path');

const viewsDir = path.join(__dirname, '..', 'views');

exports.getOverview = (req, res) => {
  res.status(200).sendFile(path.join(viewsDir, 'dashboard.html'));
};

exports.getLoginForm = (req, res) => {
  res.status(200).sendFile(path.join(viewsDir, 'login.html'));
};

exports.getSignupForm = (req, res) => {
  res.status(200).sendFile(path.join(viewsDir, 'signup.html'));
};

// Protected route: myProfile page (Practical 7)
exports.getProfile = (req, res) => {
  res.status(200).sendFile(path.join(viewsDir, 'myprofile.html'));
};

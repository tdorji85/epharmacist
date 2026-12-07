// app.js
// The express app object + all middleware and routes
// (Practical 4 - MVC Express App, Practical 5 - Builtin Middleware)

const path = require('path');
const express = require('express');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');

const AppError = require('./utils/appError');
const errorController = require('./controllers/errorController');

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'config.env') });

const app = express();

// Builtin middleware: convert the request body to JSON
app.use(express.json());

// Parse the COOKIE header (Practical 7 - the browser sends the JWT cookie)
app.use(cookieParser());

// Log all incoming requests in development
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Serve static files (css, img, js) located in the views folder
app.use(express.static(path.join(__dirname, 'views')));

// Register routes
app.use('/api/v1/users', require('./routes/userRoutes'));
app.use('/api/v1/news', require('./routes/newsRoutes'));
app.use('/', require('./routes/viewRoutes'));

// 404 handler for unknown routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global error handling middleware (Practical 5)
app.use(errorController);

module.exports = app;

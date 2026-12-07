// server.js
// Entry point: connect to the database and start listening (Practical 4)

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const app = require('./app');

// Load environment variables
dotenv.config({ path: `${__dirname}/config.env` });

// ---------------------------------------------------------------------------
// Database connection
// We set up both MongoDB Atlas (cloud) and a local database.
// If a DATABASE string is configured we prefer it, otherwise we use the local one.
// ---------------------------------------------------------------------------
const database = process.env.DATABASE
  ? process.env.DATABASE.replace('<PASSWORD>', process.env.DATABASE_PASSWORD)
  : process.env.DATABASE_LOCAL;

mongoose.connect(database, {
  useNewUrlParser: true,
  autoIndex: true,
})
  .then(() => console.log('DB connection successful!'))
  .catch((err) =>
    console.error(`DB connection failed: ${err.message}. Retrying in 5s...`)
  );

// Start the server
const port = process.env.PORT || 4001;
app.listen(port, () => {
  console.log(`App running on port ${port}...`);
});

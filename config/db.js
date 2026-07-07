// config/db.js
// Handles the MongoDB connection using Mongoose.

const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/migration-companion';

  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    // Exit the process if we can't connect to the database - the app is useless without it.
    process.exit(1);
  }
}

module.exports = connectDB;

// server.js
// Entry point for the Migration Companion app.

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const checklistRoutes = require('./routes/checklistRoutes');
const shoppingRoutes = require('./routes/shoppingRoutes');
const configRoutes = require('./routes/configRoutes');

const app = express();

// Connect to MongoDB
connectDB();

// Core middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend (HTML/CSS/JS) from /public
app.use(express.static(path.join(__dirname, 'public')));

// API routes
app.use('/api/checklist', checklistRoutes);
app.use('/api/shopping', shoppingRoutes);
app.use('/api/config', configRoutes);

// Fallback: send index.html for any non-API GET request (simple multi-page app,
// but this keeps direct links to /checklist.html etc. working via static serving too)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Centralized error handler - must be registered last
app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Migration Companion running at http://localhost:${PORT}`);
});

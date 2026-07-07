// routes/configRoutes.js
// Exposes a couple of app-level settings (like the departure date) to the frontend.

const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    success: true,
    data: {
      departureDate: process.env.DEPARTURE_DATE || null,
      destinationCity: 'Prague',
    },
  });
});

module.exports = router;

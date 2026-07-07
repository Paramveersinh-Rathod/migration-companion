// routes/checklistRoutes.js

const express = require('express');
const router = express.Router();
const {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  getStats,
} = require('../controllers/checklistController');

// Stats route must come before /:id to avoid being treated as an ID param
router.get('/stats/summary', getStats);

router.route('/').get(getItems).post(createItem);

router.route('/:id').get(getItem).put(updateItem).delete(deleteItem);

module.exports = router;

// routes/shoppingRoutes.js

const express = require('express');
const router = express.Router();
const {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  getStats,
} = require('../controllers/shoppingController');

router.get('/stats/summary', getStats);

router.route('/').get(getItems).post(createItem);

router.route('/:id').get(getItem).put(updateItem).delete(deleteItem);

module.exports = router;

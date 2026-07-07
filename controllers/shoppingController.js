// controllers/shoppingController.js
// CRUD operations + search/filter/stats for the shopping list.

const ShoppingItem = require('../models/ShoppingItem');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all shopping items (supports search & filter)
// @route   GET /api/shopping
const getItems = asyncHandler(async (req, res) => {
  const { search, category } = req.query;

  const query = {};

  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  const items = await ShoppingItem.find(query).sort({ createdAt: -1 });
  res.json({ success: true, count: items.length, data: items });
});

// @desc    Get single shopping item
// @route   GET /api/shopping/:id
const getItem = asyncHandler(async (req, res) => {
  const item = await ShoppingItem.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Shopping item not found' });
  }
  res.json({ success: true, data: item });
});

// @desc    Create shopping item
// @route   POST /api/shopping
const createItem = asyncHandler(async (req, res) => {
  const { name, category, quantity, estimatedPrice, purchased } = req.body;
  const item = await ShoppingItem.create({ name, category, quantity, estimatedPrice, purchased });
  res.status(201).json({ success: true, data: item });
});

// @desc    Update shopping item
// @route   PUT /api/shopping/:id
const updateItem = asyncHandler(async (req, res) => {
  const item = await ShoppingItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    return res.status(404).json({ success: false, message: 'Shopping item not found' });
  }
  res.json({ success: true, data: item });
});

// @desc    Delete shopping item
// @route   DELETE /api/shopping/:id
const deleteItem = asyncHandler(async (req, res) => {
  const item = await ShoppingItem.findByIdAndDelete(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Shopping item not found' });
  }
  res.json({ success: true, data: {} });
});

// @desc    Get summary stats for dashboard (costs, purchased progress)
// @route   GET /api/shopping/stats/summary
const getStats = asyncHandler(async (req, res) => {
  const items = await ShoppingItem.find();

  const totalItems = items.length;
  const purchasedItems = items.filter((i) => i.purchased).length;

  const totalEstimatedCost = items.reduce(
    (sum, i) => sum + (i.estimatedPrice || 0) * (i.quantity || 1),
    0
  );

  const totalSpent = items
    .filter((i) => i.purchased)
    .reduce((sum, i) => sum + (i.estimatedPrice || 0) * (i.quantity || 1), 0);

  res.json({
    success: true,
    data: {
      totalItems,
      purchasedItems,
      remainingItems: totalItems - purchasedItems,
      totalEstimatedCost,
      totalSpent,
    },
  });
});

module.exports = {
  getItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  getStats,
};

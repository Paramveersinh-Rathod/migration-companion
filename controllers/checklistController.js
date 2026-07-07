// controllers/checklistController.js
// CRUD operations + search/filter/sort for checklist items.

const Checklist = require('../models/Checklist');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all checklist items (supports search, filter, sort)
// @route   GET /api/checklist
const getItems = asyncHandler(async (req, res) => {
  const { search, category, sortBy } = req.query;

  const query = {};

  if (search) {
    query.title = { $regex: search, $options: 'i' };
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  let sort = { createdAt: -1 }; // newest first by default

  if (sortBy === 'priority') {
    // Custom priority order: High > Medium > Low
    // We fetch then sort in JS since Mongo doesn't know our custom enum order.
    const items = await Checklist.find(query);
    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    items.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
    return res.json({ success: true, count: items.length, data: items });
  }

  if (sortBy === 'completion') {
    sort = { completed: 1, createdAt: -1 };
  }

  const items = await Checklist.find(query).sort(sort);
  res.json({ success: true, count: items.length, data: items });
});

// @desc    Get single checklist item
// @route   GET /api/checklist/:id
const getItem = asyncHandler(async (req, res) => {
  const item = await Checklist.findById(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Checklist item not found' });
  }
  res.json({ success: true, data: item });
});

// @desc    Create checklist item
// @route   POST /api/checklist
const createItem = asyncHandler(async (req, res) => {
  const { title, category, priority, completed } = req.body;
  const item = await Checklist.create({ title, category, priority, completed });
  res.status(201).json({ success: true, data: item });
});

// @desc    Update checklist item
// @route   PUT /api/checklist/:id
const updateItem = asyncHandler(async (req, res) => {
  const item = await Checklist.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) {
    return res.status(404).json({ success: false, message: 'Checklist item not found' });
  }
  res.json({ success: true, data: item });
});

// @desc    Delete checklist item
// @route   DELETE /api/checklist/:id
const deleteItem = asyncHandler(async (req, res) => {
  const item = await Checklist.findByIdAndDelete(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Checklist item not found' });
  }
  res.json({ success: true, data: {} });
});

// @desc    Get summary stats for dashboard
// @route   GET /api/checklist/stats/summary
const getStats = asyncHandler(async (req, res) => {
  const total = await Checklist.countDocuments();
  const completed = await Checklist.countDocuments({ completed: true });
  res.json({
    success: true,
    data: {
      total,
      completed,
      remaining: total - completed,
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

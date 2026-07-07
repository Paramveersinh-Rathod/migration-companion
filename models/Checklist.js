// models/Checklist.js
// Simple schema for a migration checklist item.

const mongoose = require('mongoose');

const CATEGORIES = [
  'Documents',
  'Clothes',
  'Electronics',
  'Medicines',
  'Travel',
  'Finance',
  'Miscellaneous',
];

const checklistSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    category: {
      type: String,
      enum: CATEGORIES,
      default: 'Miscellaneous',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true, // adds createdAt & updatedAt automatically
  }
);

module.exports = mongoose.model('Checklist', checklistSchema);
module.exports.CATEGORIES = CATEGORIES;

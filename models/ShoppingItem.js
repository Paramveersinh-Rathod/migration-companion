// models/ShoppingItem.js
// Simple schema for a shopping list item to buy before the move.

const mongoose = require('mongoose');

const CATEGORIES = [
  'Clothes',
  'Electronics',
  'Toiletries',
  'Medicines',
  'Travel',
  'Accessories',
  'Miscellaneous',
];

const shoppingItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      maxlength: [150, 'Name cannot exceed 150 characters'],
    },
    category: {
      type: String,
      enum: CATEGORIES,
      default: 'Miscellaneous',
    },
    quantity: {
      type: Number,
      default: 1,
      min: [1, 'Quantity must be at least 1'],
    },
    estimatedPrice: {
      type: Number,
      default: 0,
      min: [0, 'Price cannot be negative'],
    },
    purchased: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ShoppingItem', shoppingItemSchema);
module.exports.CATEGORIES = CATEGORIES;

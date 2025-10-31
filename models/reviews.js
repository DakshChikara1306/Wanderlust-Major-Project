// ================== Imports ==================
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

// ================== Review Schema Definition ==================
const reviewSchema = new Schema({
  // Comment left by the user
  comment: String, // lowercase 'comment'

  // Rating given by the user (1 to 5)
  rating: {
    type: Number,
    min: 1, // Minimum allowed rating
    max: 5, // Maximum allowed rating
  },

  // Date when the review was created
  createdAt: {
    type: Date,
    default: Date.now, // Defaults to current date and time
  },
  author: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
});

// ================== Model Creation & Export ==================
module.exports = mongoose.model("Review", reviewSchema);

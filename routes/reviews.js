// ================== Imports ==================
const express = require("express");
const router = express.Router({ mergeParams: true }); // mergeParams allows access to :id from parent route
const wrapAsync = require("../utils/wrapAsync.js"); // Utility to catch async errors
const expressError = require("../utils/expressError.js"); // Custom error class
const Listing = require("../models/listing.js"); // Listing model
const Review = require("../models/reviews.js"); // Review model
const { isLoggedin, validateReview, isReviewauthor } = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");



// ================== Routes ==================

// ----- Create Review -----
// Add a new review to a listing
router.post("/",isLoggedin, validateReview, wrapAsync(reviewController.createReview));

// ----- Delete Review -----
// Delete a review from a listing
router.delete("/:reviewId",isLoggedin,isReviewauthor, wrapAsync(reviewController.deleteReview));

// ================== Exports ==================
module.exports = router;

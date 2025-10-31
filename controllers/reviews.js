// ================================================
// 📁 controllers/reviews.js
// ------------------------------------------------
// Purpose: Handles review creation & deletion logic
// Linked to listings (each review belongs to a listing)
// ================================================

// ---------- Imports ----------
const Listing = require("../models/listing");  // For updating reviews array inside listings
const Review = require("../models/reviews");   // Review model (stores rating, comment, author)


// ======================================================
// 🧩 CREATE REVIEW — Add a new review to a listing
// Route: POST /listings/:id/reviews
// ======================================================
module.exports.createReview = async (req, res) => {
  const { id } = req.params;

  // ---- 1. Find the listing where review needs to be added ----
  const listing = await Listing.findById(id);
  if (!listing) {
    // If listing doesn't exist → throw error
    throw new expressError(404, "Listing not found");
  }

  // ---- 2. Create a new review from form data ----
  const newReview = new Review(req.body.review);

  // ---- 3. Link the review to the logged-in user ----
  newReview.author = req.user._id;

  // ---- 4. Push the review into the listing’s reviews array ----
  listing.reviews.push(newReview);

  // ---- 5. Save both review & listing to DB ----
  await newReview.save();  // Save review separately
  await listing.save();    // Save updated listing with review reference

  // ---- 6. Confirmation message & redirect ----
  req.flash("success", "New Review Created");
  res.redirect(`/listings/${id}`);
};


// ======================================================
// 🧩 DELETE REVIEW — Remove review from listing & DB
// Route: DELETE /listings/:id/reviews/:reviewId
// ======================================================
module.exports.deleteReview = async (req, res) => {
  const { id, reviewId } = req.params;

  // ---- 1. Remove review reference from the listing’s reviews array ----
  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  // $pull → removes matching element from array (here: reviewId)

  // ---- 2. Delete the review document from the database ----
  await Review.findByIdAndDelete(reviewId);

  // ---- 3. Flash message & redirect back to the listing page ----
  req.flash("success", "Review Deleted");
  res.redirect(`/listings/${id}`);
};

// ================================================
// 📁 routes/listing.js
// ------------------------------------------------
// Purpose: Defines all routes related to listings.
// Handles CRUD operations, form rendering, validation,
// file uploads (via Multer + Cloudinary), and authentication checks.
// ================================================

// ---------- Imports ----------
const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");       // Utility to handle async errors gracefully
const { listingSchema } = require("../schema.js");        // Joi validation schema for server-side validation
const expressError = require("../utils/expressError.js"); // Custom error handler class
const Listing = require("../models/listing.js");          // Listing model
const { isLoggedin } = require("../middleware.js");        // Auth middleware (checks if user is logged in)
const listingController = require("../controllers/listings.js"); // Controller functions

// ---------- Multer (File Upload Setup) ----------
const multer = require("multer");
const { storage } = require("../cloudconfig.js");          // Cloudinary config for storing images
const upload = multer({ storage });                        // Multer setup with Cloudinary storage


// ======================================================
// 🧩 VALIDATION MIDDLEWARE
// ------------------------------------------------------
// Validates listing data before create/update operations
// Uses Joi schema from schema.js
// ======================================================
const validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);

  if (error) {
    // Combine multiple validation messages into a single string
    const msg = error.details.map(el => el.message).join(",");
    throw new expressError(400, msg); // Pass custom error with HTTP 400
  } else {
    next(); // Move to next middleware/controller
  }
};


// ======================================================
// 🧩 ROOT ROUTE — (GET + POST)
// ------------------------------------------------------
// GET  → Show all listings
// POST → Create new listing (with image upload, validation, and auth)
// ======================================================
router
  .route("/")
  .get(wrapAsync(listingController.index)) // Display all listings
  .post(
    isLoggedin,                             // Must be logged in
    upload.single("listing[image]"),        // Handle single image upload
    validateListing,                        // Validate data with Joi
    wrapAsync(listingController.createListing) // Controller function
  );


// ======================================================
// 🧩 NEW LISTING FORM ROUTE
// ------------------------------------------------------
// GET → Show form to create a new listing
// ======================================================
router.get("/new", isLoggedin, listingController.renderNewform);


// ======================================================
// 🧩 SPECIFIC LISTING ROUTES — (GET + PUT + DELETE)
// ------------------------------------------------------
// GET    → Show listing details
// PUT    → Update listing (with optional image upload)
// DELETE → Remove listing
// ======================================================
router
  .route("/:id")
  .get(wrapAsync(listingController.showListing))
  .put(
    isLoggedin,                            // Only logged-in users can edit
    upload.single("listing[image]"),       // Optional image update
    validateListing,                       // Validate input data
    wrapAsync(listingController.updateListing)
  )
  .delete(isLoggedin, wrapAsync(listingController.deleteListing));


// ======================================================
// 🧩 EDIT FORM ROUTE
// ------------------------------------------------------
// GET → Render the edit form for a specific listing
// ======================================================
router.get(
  "/:id/edit",
  isLoggedin,                              // Ensure user is logged in
  wrapAsync(listingController.renderEditform)
);


// ======================================================
// 🧩 EXPORT ROUTER
// ------------------------------------------------------
// Makes the router available to app.js
// ======================================================
module.exports = router;

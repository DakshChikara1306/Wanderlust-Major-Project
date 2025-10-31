// ================================================
// 📁 controllers/listing.js
// ------------------------------------------------
// Purpose: Handles all CRUD operations for Listings
// Includes geocoding support (via OpenStreetMap)
// and image upload integration with Cloudinary.
// ================================================

// ---------- Imports ----------
const Listing = require("../models/listing");   // Mongoose model for listings
const NodeGeocoder = require('node-geocoder');  // Library for converting addresses → coordinates

// ---------- Geocoder Configuration ----------
// Using OpenStreetMap (free provider, no API key required)
const geocoder = NodeGeocoder({
  provider: 'openstreetmap'
});

// ======================================================
// 🧩 INDEX ROUTE — Display all listings
// Route: GET /listings
// ======================================================
module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index", { allListings });
};

// ======================================================
// 🧩 RENDER NEW FORM — Show new listing form
// Route: GET /listings/new
// ======================================================
module.exports.renderNewform = (req, res) => {
  res.render("listings/new");
};

// ======================================================
// 🧩 SHOW LISTING — Display details of a single listing
// Route: GET /listings/:id
// ======================================================
module.exports.showListing = async (req, res) => {
  const { id } = req.params;

  // Populate reviews (and their authors) + listing owner
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: { path: "author" },
    })
    .populate("owner");

  // Handle case: listing not found
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  res.render("listings/show", { listing });
};

// ======================================================
// 🧩 CREATE LISTING — Add new listing to DB
// Route: POST /listings
// ======================================================
module.exports.createListing = async (req, res) => {
  // ---- 1. Geocode location ----
  const geoData = await geocoder.geocode(req.body.listing.location);
  const latitude = geoData[0]?.latitude || 0;
  const longitude = geoData[0]?.longitude || 0;

  // ---- 2. Extract uploaded image details ----
  let url = req.file.path;
  let filename = req.file.filename;

  // ---- 3. Prepare new listing data ----
  const listingData = {
    ...req.body.listing,                      // Spread form data (title, price, etc.)
    image: { url: req.body.listing.image },   // Temporary placeholder (overridden below)
    owner: req.user._id,                      // Assign current user as owner
    geometry: { lat: latitude, lng: longitude } // Store geocoded location
  };

  // ---- 4. Create & save new listing ----
  const newListing = new Listing(listingData);
  newListing.image = { url, filename }; // Overwrite image with uploaded one
  await newListing.save();

  // ---- 5. Redirect & flash message ----
  req.flash("success", "New Listing Created");
  res.redirect(`/listings/${newListing._id}`);
};

// ======================================================
// 🧩 RENDER EDIT FORM — Show edit page for a listing
// Route: GET /listings/:id/edit
// ======================================================
module.exports.renderEditform = async (req, res) => {
  const { id } = req.params;

  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  // Create a smaller preview image (Cloudinary transformation)
  let originalImageUrl = listing.image.url.replace("/upload", "/upload/h_300,w_250");

  res.render("listings/edit", { listing, originalImageUrl });
};

// ======================================================
// 🧩 UPDATE LISTING — Update existing listing details
// Route: PUT /listings/:id
// ======================================================
module.exports.updateListing = async (req, res) => {
  const { id } = req.params;

  // ---- 1. Find existing listing ----
  let listing = await Listing.findById(id);

  // ---- 2. Update listing fields from form ----
  listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

  // ---- 3. If location changed, re-geocode ----
  if (req.body.listing.location) {
    const geoData = await geocoder.geocode(req.body.listing.location);
    const latitude = geoData[0]?.latitude || 0;
    const longitude = geoData[0]?.longitude || 0;

    listing.geometry = { lat: latitude, lng: longitude };
  }

  // ---- 4. If a new image uploaded, replace old one ----
  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
  }

  // ---- 5. Save updated listing ----
  await listing.save();

  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};

// ======================================================
// 🧩 DELETE LISTING — Remove listing from DB
// Route: DELETE /listings/:id
// ======================================================
module.exports.deleteListing = async (req, res) => {
  const { id } = req.params;

  const deletedListing = await Listing.findByIdAndDelete(id);

  if (!deletedListing) {
    throw new expressError(404, "Listing not found");
  }

  req.flash("success", "Listing Deleted");
  res.redirect("/listings");
};

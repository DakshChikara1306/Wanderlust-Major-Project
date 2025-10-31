// ================================================
// 📁 models/listing.js
// ------------------------------------------------
// Purpose: Defines the Mongoose schema and model
// for listings in the Wanderlust app.
// Each listing can have images, reviews, location data, and an owner.
// ================================================

// ---------- Imports ----------
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const review = require("./reviews"); // Review model — used for cascading delete (when listing deleted)


// ======================================================
// 🧩 Listing Schema Definition
// ------------------------------------------------------
// This schema defines how each listing is structured in MongoDB.
// ======================================================
const listingSchema = new Schema(
  {
    // 🏷️ Title of the listing (Required)
    title: {
      type: String,
      required: true,
    },

    // 📝 Description or details about the listing
    description: String,

    // 🖼️ Image info — stored as an object (Cloudinary URL & filename)
    image: {
      url: String,
      filename: String,
    },

    // 💰 Price of the listing (Required)
    price: {
      type: Number,
      required: true,
    },

    // 📍 Basic textual location (e.g. city or region)
    location: String,

    // 🌍 Country name
    country: String,

    // 🗺️ Geometry field (for storing latitude & longitude)
    geometry: {
      lat: Number,
      lng: Number,
    },

    // ⭐ Array of reviews (ObjectId references to Review documents)
    reviews: [
      {
        type: Schema.Types.ObjectId,
        ref: "Review",
      },
    ],

    // 👤 Owner of the listing (references a User document)
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    // Automatically track creation and update times
    timestamps: true,
  }
);


// ======================================================
// 🧩 Middleware — Cascade Delete Reviews
// ------------------------------------------------------
// After a listing is deleted, this middleware ensures
// all associated reviews are also removed from the database.
// ======================================================
listingSchema.post("findOneAndDelete", async (listing) => {
  if (listing) {
    // Delete all reviews that belong to the deleted listing
    await review.deleteMany({ _id: { $in: listing.reviews } });
  }
});


// ======================================================
// 🧩 Model Creation
// ------------------------------------------------------
// Creates a Mongoose model called "Listing" based on listingSchema.
// ======================================================
const Listing = mongoose.model("Listing", listingSchema);


// ======================================================
// 🧩 Exports
// ------------------------------------------------------
// Makes the Listing model available to the rest of the app.
// ======================================================
module.exports = Listing;

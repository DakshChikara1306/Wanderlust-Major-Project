// ============================================================
//  INDEX.JS — DATABASE INITIALIZATION SCRIPT
//  Description: Connects to MongoDB and seeds initial listing data
//  Author: Daksh Chikara
// ============================================================


// ================== Imports ==================
const mongoose = require("mongoose");
const initData = require("./data.js");                // Seed data file
const Listing = require("../models/listing.js");      // Mongoose Listing model


// ================== Database Connection ==================
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

// Connect to MongoDB using async/await
async function main() {
  await mongoose.connect(MONGO_URL);
}

// Establish connection and log status
main()
  .then(() => console.log("✅ Connected to Database"))
  .catch((err) => console.log("❌ Database Connection Error:", err));


// ================== Initialize Database ==================
// Function to reset and seed the database
const initDB = async () => {
  // Delete all existing listings
  await Listing.deleteMany({});

  // Insert fresh data from initData
  await Listing.insertMany(initData.data);

  console.log("🌱 Database Initialized with Sample Data");
};

// Run the initializer
initDB();

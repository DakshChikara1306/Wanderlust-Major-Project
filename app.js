// ============================================================
//  APP.JS — MAIN APPLICATION ENTRY POINT
//  Description: Express server setup for Wanderlust project
//  Author: Daksh Chikara
// ============================================================


// ================== Environment Configuration ==================
// Load environment variables from .env file if not in production mode
if (process.env.NODE_ENV != "production") {
  require("dotenv").config();
}
console.log(process.env.SECRET); // Debug: check if SECRET is loaded


// ================== Imports & App Initialization ==================
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");           // Enables PUT & DELETE via query "_method"
const ejsMate = require("ejs-mate");                         // Template engine supporting layouts & partials
const session = require("express-session");                   // Handles user sessions
const MongoStore = require('connect-mongo');

const flash = require("connect-flash");                       // Displays temporary flash messages
const passport = require("passport");                         // Authentication middleware
const localStrategy = require("passport-local");              // Local strategy for username/password auth

// ----- Mongoose Models -----
const Listing = require("./models/listing.js");
const Review = require("./models/reviews.js");
const User = require("./models/user.js");

// ----- Utilities -----
const wrapAsync = require("./utils/wrapAsync.js");            // Handles async errors gracefully
const expressError = require("./utils/expressError.js");      // Custom error handler class
const { listingSchema, reviewSchema } = require("./schema.js"); // Joi validation schemas

// ----- Routers -----
const listingRouter = require("./routes/listing.js");
const userRouter = require("./routes/user.js");
const reviewRouter = require("./routes/reviews.js");


// ============================================================
//  DATABASE CONNECTION (MongoDB via Mongoose)
// ============================================================

const dburl = process.env.ATLASDB_URL;

async function main() {
  await mongoose.connect(dburl);
}
main()
  .then(() => console.log("✅ Connected to Database"))
  .catch((err) => console.log("❌ Database Connection Error:", err));


// ============================================================
//  MIDDLEWARE & APP CONFIGURATION
// ============================================================

// ----- View Engine Setup -----
app.set("view engine", "ejs");                                // Use EJS templates
app.set("views", path.join(__dirname, "views"));              // Views directory path
app.engine("ejs", ejsMate);                                   // Use ejs-mate for layout support

// ----- Core Middleware -----
app.use(express.urlencoded({ extended: true }));              // Parse form data (req.body)
app.use(methodOverride("_method"));                           // Support PUT/DELETE in forms
app.use(express.static(path.join(__dirname, "/public")));     // Serve static files (CSS, JS, Images)


// ============================================================
//  SESSION & FLASH MESSAGE CONFIGURATION
// ============================================================

// ----- Session Options -----
const store = MongoStore.create({
  mongoUrl: dburl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24*3600,
});

store.on("error", ()=>{
  console.log("Error in MONGO session store", err);
});

const sessionOption = {
  store,
  secret: process.env.SECRET,                                // Secret key for session encryption
  resave: false,                                              // Prevents resaving unchanged sessions
  saveUninitialized: true,                                    // Save new but unmodified sessions
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,            // Expires in 7 days
    maxAge: 7 * 24 * 60 * 60 * 1000,                          // Cookie valid for 7 days
    httpOnly: true,                                           // Security: prevents JS access to cookies
  },
};


// ----- Session & Flash Middleware -----
app.use(session(sessionOption));                              // Enable sessions
app.use(flash());                                             // Enable flash message functionality


// ============================================================
//  PASSPORT CONFIGURATION (Authentication)
// ============================================================

// ----- Passport Initialization -----
app.use(passport.initialize());                               // Initialize Passport middleware
app.use(passport.session());                                  // Enable persistent login sessions

// ----- Local Strategy (Username + Password) -----
passport.use(new localStrategy(User.authenticate()));          // Use LocalStrategy with User model

// ----- Session Serialization -----
passport.serializeUser(User.serializeUser());                 // Store user in session
passport.deserializeUser(User.deserializeUser());             // Retrieve user from session


// ============================================================
//  GLOBAL MIDDLEWARE (Accessible in All Views)
// ============================================================

// Set local variables for all templates (for flash messages & logged-in user)
app.use((req, res, next) => {
  res.locals.success = req.flash("success");                  // Success flash message
  res.locals.error = req.flash("error");                      // Error flash message
  res.locals.currentUser = req.user;                          // Currently logged-in user
  next();
});


// ============================================================
//  ROUTES
// ============================================================

// ----- Home Route -----
app.get("/", (req, res) => {
  res.render("home");                                         // Render homepage
});

// ----- Listings Routes -----
app.use("/listings", listingRouter);                          // All listing-related routes

// ----- Reviews Routes -----
app.use("/listings/:id/reviews", reviewRouter);               // Nested review routes

// ----- Users Routes -----
app.use("/", userRouter);                                     // User registration/login routes


// ============================================================
//  ERROR HANDLING
// ============================================================

// 1️⃣ Handle 404 - Page Not Found
app.use((req, res, next) => {
  next(new expressError(404, "Page not found!"));             // Trigger custom 404 error
});

// 2️⃣ Handle All Other Errors (Global Error Handler)
app.use((err, req, res, next) => {
  const { statusCode = 500 } = err;                           // Default to 500 if no status code
  if (!err.message) err.message = "Something went wrong!";    // Default error message
  res.status(statusCode).render("error.ejs", { err });        // Render error page
});


// ============================================================
//  START THE SERVER
// ============================================================
app.listen(8080, () => {
  console.log("🚀 Server running on http://localhost:8080");
});

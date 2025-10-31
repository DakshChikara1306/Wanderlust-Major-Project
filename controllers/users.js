// ================================================
// 📁 controllers/users.js
// ------------------------------------------------
// Purpose: Handles all user authentication logic
// (Signup, Login, Logout, and Form Rendering)
// Uses Passport.js local strategy for authentication.
// ================================================

// ---------- Imports ----------
const User = require("../models/user"); // User model (passport-local-mongoose integrated)


// ======================================================
// 🧩 RENDER SIGNUP FORM — Show the signup page
// Route: GET /signup
// ======================================================
module.exports.renderSignupform = (req, res) => {
  res.render("users/signup");
};


// ======================================================
// 🧩 RENDER LOGIN FORM — Show the login page
// Route: GET /login
// ======================================================
module.exports.renderLoginform = (req, res) => {
  res.render("users/login");
};


// ======================================================
// 🧩 SIGNUP — Register a new user and log them in
// Route: POST /signup
// ======================================================
module.exports.signup = async (req, res, next) => {
  try {
    // ---- 1. Extract form data ----
    const { username, email, password } = req.body;

    // ---- 2. Create a new user instance ----
    const user = new User({ username, email });

    // ---- 3. Register user with hashed password (handled by passport-local-mongoose) ----
    const registeredUser = await User.register(user, password);

    // ---- 4. Automatically log the user in after registration ----
    req.login(registeredUser, (err) => {
      if (err) return next(err);

      // ---- 5. Flash message + redirect ----
      req.flash("success", `Welcome to Wanderlust, ${username}! 🎉`);

      // Redirect to last attempted protected route OR listings
      const redirectUrl = req.session.redirectUrl || "/listings";
      delete req.session.redirectUrl;

      res.redirect(redirectUrl);
    });
  } catch (e) {
    // Handle errors (e.g. duplicate username/email)
    req.flash("error", e.message);
    res.redirect("/signup");
  }
};


// ======================================================
// 🧩 LOGIN — Authenticate and redirect user
// Route: POST /login
// (passport.authenticate middleware runs before this)
// ======================================================
module.exports.login = (req, res) => {
  // ---- 1. Show welcome message ----
  req.flash("success", `Welcome back, ${req.user.username}! 👋`);

  // ---- 2. Redirect to intended URL or listings ----
  const redirectUrl = res.locals.redirectUrl || "/listings";
  delete req.session.redirectUrl;

  res.redirect(redirectUrl);
};


// ======================================================
// 🧩 LOGOUT — End user session
// Route: GET /logout
// ======================================================
module.exports.logout = (req, res, next) => {
  // Passport’s built-in logout method
  req.logout((err) => {
    if (err) return next(err);

    req.flash("success", "You have successfully logged out 👋");
    res.redirect("/listings");
  });
};

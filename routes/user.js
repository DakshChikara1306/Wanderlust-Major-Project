// ================== Imports ==================
const express = require("express");
const router = express.Router();
const User = require("../models/user.js"); // User model
const passport = require("passport"); // Passport for authentication
const { saveRedirectUrl } = require("../middleware.js");
const userController = require("../controllers/users.js")



router.route("/signup")
.get( userController.renderSignupform)
.post( userController.signup );

router.route("/login")
.get( userController.renderLoginform )
.post( saveRedirectUrl, passport.authenticate("local", {failureRedirect: "/login",failureFlash: true}),
  userController.login);


// ================== Logout Route ==================
router.get("/logout", userController.logout);

// ================== Exports ==================
module.exports = router;

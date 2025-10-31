// ================== Imports ==================
const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose"); // For username/password authentication

// ================== User Schema Definition ==================
const userSchema = new Schema({
  // Email of the user (required)
  email: {
    type: String,
    required: true,
  },
});

// ================== Plugins ==================
// Adds username, hash and salt fields to store the user credentials
// Provides methods for authentication, password hashing, and login
userSchema.plugin(passportLocalMongoose);

// ================== Model Creation & Export ==================
module.exports = mongoose.model("User", userSchema);

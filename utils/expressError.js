// ================== Custom Express Error Class ==================

// Extends the built-in Error class to include a status code
class expressError extends Error {
    constructor(statusCode, message) {
      super();               // Call parent Error constructor
      this.statusCode = statusCode; // HTTP status code (e.g., 404, 500)
      this.message = message;       // Error message
    }
  }
  
  // Export the class for use in other files
  module.exports = expressError;
  
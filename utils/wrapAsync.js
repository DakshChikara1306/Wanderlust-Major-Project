// ================== wrapAsync Utility ==================
// Wraps an async function and automatically catches errors,
// passing them to Express's next() function for error handling.

module.exports = (fn) => {
    return (req, res, next) => {
      fn(req, res, next).catch(next); // If async function throws, pass error to next()
    };
  };
  
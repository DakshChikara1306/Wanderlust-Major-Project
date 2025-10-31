const Joi = require('joi');

// ===================== Listing Validation Schema =====================
// Validates the data sent when creating or updating a Listing
module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),         // Title of the listing (required)
        description: Joi.string().required(),   // Description of the listing (required)
        location: Joi.string().required(),      // Specific location/city of the listing (required)
        country: Joi.string().required(),       // Country where the listing is located (required)
        price: Joi.number().required().min(0),  // Price per night (required, minimum 0)
        image: Joi.string().allow("", null)     // URL of the image (optional, can be empty or null)
    }).required() // Ensures the 'listing' object exists
});

// ===================== Review Validation Schema =====================
// Validates the data sent when creating a Review for a Listing
module.exports.reviewSchema = Joi.object({
    review: Joi.object({
        rating: Joi.number().required().min(1).max(5), // Rating between 1 and 5 (required)
        comment: Joi.string().required(),              // Review comment (required)
    }).required() // Ensures the 'review' object exists
});

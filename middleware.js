const { reviewSchema } = require("./schema");
const expressError = require("./utils/expressError");
const {listingSchema} = require("./schema");
const Review = require("./models/reviews");
// middleware.js
module.exports.isLoggedin = (req, res, next) => {
  if (!req.isAuthenticated()) {
    // Save the requested URL to session
    req.session.redirectUrl = req.originalUrl; 
    req.flash("error", "You must be logged in first!");
    return res.redirect("/login");
  }
  next();
};

module.exports.saveRedirectUrl = (req,res,next)=>{
  if(req.session.redirectUrl){
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
}

// ================== Validation Middleware ==================

module.exports.validateReview = (req,res,next)=>{
  let {error} = reviewSchema.validate(req.body);
  if(error){
    let errMsg = error.details.map((el)=> el.message).join(",");
    throw new expressError(400,errMsg);
  }else{
    next();
  }
};

module.exports.isReviewauthor = async (req, res, next) => {
  const { id, reviewId } = req.params;
  const review = await Review.findById(reviewId);
  if(!review){
      req.flash("error", "Review not found");
      return res.redirect(`/listings/${id}`);
  }
  if(!req.user._id.equals(review.author)){
      req.flash("error", "You are not the author of this review");
      return res.redirect(`/listings/${id}`);
  }
  next();
};

const Listing = require("./models/listing");
const {listingSchema , reviewSchema} = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");
const Review = require("./models/review.js");


module.exports.isLoggedIn = (req,res,next) => {
    // console.log(req);
    if(!req.isAuthenticated()){ // isAuthenticated -> checks if the user is logged In
        req.session.redirectUrl = req.originalUrl; 
        req.flash("error", "You must be logged in, to create listing");
        return res.redirect("/login");
    }
    next();
} // req.session.redirectUrl = req.originalUrl; --> this wont remain since when   
  // re-loggining the session resets 
  // So, we are making a local to store 
  // So, the saveRedirectUrl middleware is put in the begining

module.exports.saveRedirectUrl = (req,res,next) => {
    if(req.session.redirectUrl){
        res.locals.redirectUrl = req.session.redirectUrl;
    }
    next();
}

module.exports.isOwner = async (req,res,next) => {
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if(!listing.owner._id.equals(res.locals.currUser._id)){
        req.flash("error","You are not the owner of this listing!");
        return res.redirect(`/listings/${id}`);
    }
    next();
}


// Listing Validation
module.exports.validateListing = (req,res,next) => {
    let {error} = listingSchema.validate(req.body);
    // console.log(result);
    if(error){
        // console.log(error.details);
        let errorMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,errorMsg);
    } else {
        next();
    }
}



// Review validation
module.exports.validateReview = (req,res,next) => {
    let {error} = reviewSchema.validate(req.body);
    // console.log(result);
    if(error){
        // console.log(error.details);
        let errorMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,errorMsg);
    } else {
        next();
    }
}


// Is Review author
module.exports.isReviewAuthor = async (req,res,next) => {
    let { id , reviewId} = req.params;
    let review = await Review.findById(reviewId);
    if(!review.author._id.equals(res.locals.currUser._id)){
        req.flash("error","You are not the owner of this Review!");
        return res.redirect(`/listings/${id}`);
    }
    next();
}




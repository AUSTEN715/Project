const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");//For error Handling
const Listing = require("../models/listing.js");
// const {reviewSchema} = require("../schema.js");
const {isLoggedIn , isOwner , validateListing} = require("../middleware.js");

const listingController = require("../controllers/listings.js");
const multer  = require('multer')
const {storage} = require("../cloudConfig.js");
const upload = multer({ storage }) 
// const upload = multer({ dest: 'storage/' }) // file will be stored in the uploads folder

// same routes are put together 
router
    .route("/")
    .get(wrapAsync (listingController.index))// Index Route
    .post(isLoggedIn , validateListing , upload.single("listing[image]") , wrapAsync(listingController.createListing)); // Create Route


// New route
router.get("/new", isLoggedIn , listingController.renderNewForm );

router
    .route("/:id")
    .get(wrapAsync (listingController.showListing)) // Show Route
    .put(isLoggedIn , isOwner , upload.single("listing[image]") , validateListing , wrapAsync (listingController.updateListing)) // Update Route
    .delete(isLoggedIn , isOwner , wrapAsync (listingController.destroyListing));

// Edit Route
router.get("/:id/edit", isLoggedIn , isOwner, wrapAsync (listingController.renderEditForm));


// // Index Route
// router.get("/",  wrapAsync (listingController.index));


// // Show Route
// router.get("/:id",  wrapAsync (listingController.showListing));


// // Create Route
// router.post("/", isLoggedIn , validateListing , wrapAsync(listingController.createListing));


// // Update Route
// router.put("/:id", isLoggedIn , isOwner , validateListing , wrapAsync (listingController.updateListing));

// // Delete Route
// router.delete("/:id", isLoggedIn , isOwner , wrapAsync (listingController.destroyListing));

module.exports = router;
const Listing = require("../models/listing");


module.exports.index = async (req,res) => {
    let allListings = await Listing.find();
    res.render("./listings/index.ejs", {allListings});
};

module.exports.renderNewForm = (req,res) => {
    res.render("./listings/new.ejs");
};

module.exports.showListing = async (req,res) => {
    let {id} = req.params;
    let listings = await Listing.findById(id).populate({path: "reviews" , populate: {
        path: "author"
        },
    }).populate("owner");
    // console.log(listings); 
    if (!listings) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }
    res.render("./listings/show.ejs", {listings});  
};

module.exports.createListing = async (req,res) => {
    // let {title, description, image, price, country, location} = req.body;
    // if(!req.body.Listing){  // this works here because wrapAsync catches any error (including throw) inside an async function and forwards it to your error middleware.
    //     throw new ExpressError(400,"Send valid data for listing");
    // }
    // console.log(req.body);
    let url = req.file.path; //Each uploaded file’s info is in req.files
    let filename = req.file.filename;
    let newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;  // user -> by passport
    newListing.image = {url,filename};
    await newListing.save();
    req.flash("success", "New Listing Created"); // create
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req,res) => {
    let {id} = req.params;
    let list = await Listing.findById(id);
    if (!list) {
        req.flash("error", "Listing not found");
        return res.redirect("/listings");
    }

    // let originalImageUrl = list.image.url;
    // originalImageUrl = originalImageUrl.replace("/upload" , "/upload/w_250");

    let imageUrl = list.image.url;
    let previewImageUrl = "";
    if (imageUrl.includes('cloudinary')) {  // imp
        // Apply Cloudinary's resize logic
        previewImageUrl = imageUrl.replace("/upload", "/upload/w_350,h_200,c_fill");
    }
    else if (imageUrl.includes('unsplash')) {
        // unsplash --> since default had unsplash
        previewImageUrl = `${imageUrl}&w=150&h=200&fit=crop`;
    }
    else {
        previewImageUrl = imageUrl;
    }

    res.render("./listings/edit.ejs", {list , previewImageUrl});
};

module.exports.updateListing = async (req,res) => {
    // if(!req.body.listing){ // this works here because wrapAsync catches any error (including throw) inside an async function and forwards it to your error middleware.
    //     throw new ExpressError(400,"Send valid data for listing");
    // }
    
    let {id} = req.params;
    newListing = await Listing.findByIdAndUpdate(id,{...req.body.listing},{runValidators: true});
    if(req.file){
        let url = req.file.path;
        let filename = req.file.filename;
        newListing.image = {url,filename};
        await newListing.save();
    }
    
    req.flash("success", "Listing Edited");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req,res) => { 
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted");
    res.redirect("/listings");
};
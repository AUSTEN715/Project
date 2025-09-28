if(process.env.NODE_ENV != "production"){
    require('dotenv').config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ExpressError = require("./utils/ExpressError.js");
const engine = require('ejs-mate');
const session = require("express-session");
const MongoStore = require('connect-mongo'); // for session
const flash = require("connect-flash");
const passport = require("passport");
const User = require("./models/user.js");
const LocalStratergy = require("passport-local");
// const Listing = require("./models/listing");
// const wrapAsync = require("./utils/wrapAsync.js");//For error Handling
// const {listingSchema} = require("./schema.js");
// const Review = require("./models/review.js");
// const {reviewSchema} = require("./schema.js");

const listingsRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const user = require("./models/user.js");
const dbUrl = process.env.ATLASDB_URL;


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine('ejs', engine);
app.use(express.static(path.join(__dirname, "/public")));


main()
    .then((res) => {
        console.log("Connected to DB");
    })
    .catch((err) => {
        console.log(err);
    });

async function main() {
  await mongoose.connect(dbUrl);
}

// Using Mongo Store  --> That cookie survives a server restart as long as it hasn’t expired.
const store = MongoStore.create({ 
    mongoUrl: dbUrl,
    crypto: {
    secret: process.env.SECRET,
    },
    touchAfter: 24*3600,
});

store.on("error", (err) => {
    console.log("Error in mongo session store", err);
});

// Using sessions
const sessionOption = {
    store, // the above
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized : true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000, // not proper it seems acc to chatgpt
        maxAge: 7 * 24 * 60 * 60 * 1000, // relative one
        httpOnly : true,
    },
}

// // main route
// app.get("/", (req,res) => { 
//     res.send("Hey I am root");
// });


app.use(session(sessionOption));
app.use(flash()); // must be above all routes 

// Passport Part
app.use(passport.initialize());
app.use(passport.session()); // to remember that user in that session
passport.use(new LocalStratergy(User.authenticate())); // authenticate() -> Generates a function that is used in Passport's LocalStrategy
passport.serializeUser(User.serializeUser()); // Stores all the users info into the session
passport.deserializeUser(User.deserializeUser()); // remove the info


app.use((req,res,next) => { // middleware for flash
    res.locals.success = req.flash("success"); // res.locals -> so that any one in the templete can excess it
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user; // this is for login purpose
    next(); 
}); // you need to set before any routes are used

// // Demo User 
// app.get("/demouser", async (req,res) => {
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "Delta-Student",
//     });
    
//     let registeredUser = await User.register(fakeUser,"helloworld");
//     res.send(registeredUser);
// });

app.use("/listings", listingsRouter); // for any route that starts with /listings, use the listings router.
app.use("/listings/:id/reviews", reviewRouter );
app.use("/", userRouter);



// for all others searches it will match by this 
// * -> for all incoming requests (its not working)
// also can use app.use instead of app.all
app.all(/.*/,(req,res,next) => {
    next(new ExpressError(404,"Page not found!"));
});

app.use((err,req,res,next) => {
    let {statusCode = 500, message = "Something went wrong"} = err;
    res.status(statusCode).render("error.ejs", {err});
});

app.listen(8080, () => {
    console.log("Server is listening to port 8080");
});
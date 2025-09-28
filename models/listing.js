const mongoose = require("mongoose");
const Review = require("./review");
const Schema = mongoose.Schema;

const listingSchema = new Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
    },
    image: {
        filename: {
            type: String,
            default: "listingimage",
        },
        url: {
            type: String,
            default:
            "https://media.istockphoto.com/id/2189735845/photo/serene-urban-lake-with-reflections-of-clouds-and-buildings-under-a-blue-sky-bengaluru-india.jpg?s=1024x1024&w=is&k=20&c=WGV-VDQLVPLuX67JNS_nUqie2irNL9QUvjAi-vq031I=",
            set: (v) =>
            v === ""
                ? "https://media.istockphoto.com/id/2189735845/photo/serene-urban-lake-with-reflections-of-clouds-and-buildings-under-a-blue-sky-bengaluru-india.jpg?s=1024x1024&w=is&k=20&c=WGV-VDQLVPLuX67JNS_nUqie2irNL9QUvjAi-vq031I="
                : v,
        },
        },

    price: {
        type: Number,
        default: 0
    },
    location: {
        type: String,
    },
    country: {
        type: String,
    },
    reviews: [
        {
            type: Schema.Types.ObjectId,
            ref: "Review",
        }
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User", 
    }
});

listingSchema.post("findOneAndDelete", async (listing) => {
    // console.log(listing); // full obj comes
    if(listing){
        await Review.deleteMany({_id : {$in : listing.reviews}});
    }
})

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
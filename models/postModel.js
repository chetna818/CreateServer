const mongoose = require("mongoose");

const postSchema = new mongoose.Schema(
  {
    postTitle: {
      type: String,
      required: true,
      trim: true,
    },
    postDescription: {
      type: String,
      required: true,
    },
    postURL: {
      type: String,
      required: true,
    },
     postReviews: [
    {
      comment: { type: String, required: true },
      likes: { type: Number, default: 0 } 
    }
  ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Post", postSchema);

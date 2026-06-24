const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "Beat Pack",
        "Preset Pack",
        "Artwork Pack",
        "Sample Pack",
        "Video Asset",
        "Service",
        "Other",
      ],
      default: "Other",
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    coverImage: {
      type: String,
      default: "",
    },

    assetUrl: {
      type: String,
      default: "",
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Listing", listingSchema);
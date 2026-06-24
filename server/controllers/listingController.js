const Listing = require("../models/Listing");

exports.createListing = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      price,
      coverImage,
      assetUrl,
    } = req.body;

    if (!title || price === undefined) {
      return res.status(400).json({
        message: "Title and price are required",
      });
    }

    const listing = await Listing.create({
      seller: req.user._id,
      title,
      description,
      category,
      price,
      coverImage,
      assetUrl,
    });

    const populatedListing = await Listing.findById(listing._id).populate(
      "seller",
      "artistName username profileImage"
    );

    res.status(201).json(populatedListing);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getListings = async (req, res) => {
  try {
    const listings = await Listing.find({ isAvailable: true })
      .populate("seller", "artistName username profileImage")
      .sort({ createdAt: -1 });

    res.json(listings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
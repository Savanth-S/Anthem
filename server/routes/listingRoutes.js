const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createListing,
  getListings,
} = require("../controllers/listingController");

router.get("/", protect, getListings);

router.post("/", protect, createListing);

module.exports = router;
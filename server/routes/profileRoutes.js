const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getMyProfile,
  updateMyProfile,
  getPublicProfile,
  getCreators,
} = require("../controllers/profileController");

router.get("/me", protect, getMyProfile);

router.put("/me", protect, updateMyProfile);

router.get("/creators/discover", protect, getCreators);

router.get("/:username", getPublicProfile);

module.exports = router;
const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createCollabPost,
  getCollabPosts,
  createCollabRequest,
  getMyCollabRequests,
  respondToCollabRequest,
} = require("../controllers/collabController");

router.get("/", protect, getCollabPosts);

router.post("/", protect, createCollabPost);

/*
  DIRECT COLLAB REQUESTS
*/

router.get(
  "/requests/me",
  protect,
  getMyCollabRequests
);

router.post(
  "/requests",
  protect,
  createCollabRequest
);

router.put(
  "/requests/:requestId/respond",
  protect,
  respondToCollabRequest
);

module.exports = router;
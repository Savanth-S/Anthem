const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createPost,
  getPosts,
  likePost,
  addComment,
  deleteComment,
  deletePostByMediaUrl,
  deletePost,
} = require("../controllers/postController");

router.get("/", protect, getPosts);

router.post("/", protect, createPost);

router.delete("/media/remove", protect, deletePostByMediaUrl);

router.put("/:id/like", protect, likePost);

router.post("/:id/comments", protect, addComment);

router.delete("/:postId/comments/:commentId", protect, deleteComment);

router.delete("/:id", protect, deletePost);

module.exports = router;
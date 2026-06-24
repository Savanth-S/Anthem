const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  getConversations,
  getMessages,
  sendMessage,
  searchCreators,
  startConversation,
} = require("../controllers/messageController");

router.get(
  "/search",
  protect,
  searchCreators
);

router.get(
  "/conversations",
  protect,
  getConversations
);

router.get(
  "/:conversationId",
  protect,
  getMessages
);

router.post(
  "/start",
  protect,
  startConversation
);

router.post(
  "/",
  protect,
  sendMessage
);

module.exports = router;
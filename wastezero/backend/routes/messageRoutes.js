const express = require("express");
const router = express.Router();

const messageController = require("../controllers/messageController");
const { verifyToken } = require("../middleware/authMiddleware");


router.post("/send", verifyToken, messageController.sendMessage);

router.get("/chat/:userId", verifyToken, messageController.getChatHistory);

router.get("/conversations", verifyToken, messageController.getConversations);

router.get("/unread", verifyToken, messageController.getUnreadCount);

module.exports = router;
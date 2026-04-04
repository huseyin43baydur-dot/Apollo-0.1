const express = require('express');
const router = express.Router();
const ChatController = require('../controllers/chatController');
const { authMiddleware } = require('../middleware/auth');

// Message endpoint (auth optional - works for guest users too)
router.post('/message', ChatController.sendMessage);

// Authenticated endpoints
router.get('/conversations/:userId', authMiddleware, ChatController.getConversations);
router.get('/conversation/:conversationId', authMiddleware, ChatController.getConversation);
router.delete('/conversation/:conversationId', authMiddleware, ChatController.deleteConversation);

module.exports = router;

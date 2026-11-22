import express from 'express';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  getOrCreateConversation,
  getConversations,
  getMessages,
  sendMessage,
  markAsRead,
  getUnreadCount,
  sendOffer
} from '../controllers/messageController.js';

const router = express.Router();

router.use(authenticateToken);
router.use(attachUser);

// Get or create conversation
router.post('/conversations', asyncHandler(getOrCreateConversation));

// Get user's conversations
router.get('/conversations', asyncHandler(getConversations));

// Get messages for a conversation
router.get('/conversations/:conversationId/messages', asyncHandler(getMessages));

// Send message
router.post('/conversations/:conversationId/messages', asyncHandler(sendMessage));

// Send offer (price negotiation)
router.post('/conversations/:conversationId/offer', asyncHandler(sendOffer));

// Mark conversation as read
router.put('/conversations/:conversationId/read', asyncHandler(markAsRead));

// Get unread count
router.get('/unread-count', asyncHandler(getUnreadCount));

export default router;
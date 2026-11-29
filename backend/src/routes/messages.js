// Messages Routes for CampusMarket
import express from 'express';
import {
  getConversations,
  getMessages,
  sendMessage,
  startConversation,
  getUnreadCount
} from '../controllers/messageController.js';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { idParamValidation } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(attachUser);

router.get('/unread-count', asyncHandler(getUnreadCount));
router.get('/conversations', asyncHandler(getConversations));
router.get('/conversations/:id', idParamValidation, asyncHandler(getMessages));
router.post('/conversations', asyncHandler(sendMessage));
router.post('/start', asyncHandler(startConversation));

export default router;
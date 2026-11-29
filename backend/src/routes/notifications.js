// Notifications Routes for CampusMarket
import express from 'express';
import {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications
} from '../controllers/notificationController.js';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { idParamValidation } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(attachUser);

router.get('/unread-count', asyncHandler(getUnreadCount));
router.get('/', asyncHandler(getNotifications));
router.put('/:id/read', idParamValidation, asyncHandler(markAsRead));
router.put('/read-all', asyncHandler(markAllAsRead));
router.delete('/:id', idParamValidation, asyncHandler(deleteNotification));
router.delete('/', asyncHandler(clearAllNotifications));

export default router;
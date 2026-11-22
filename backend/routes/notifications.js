import express from 'express';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
  getUnreadCount
} from '../controllers/notificationController.js';

const router = express.Router();

router.use(authenticateToken);
router.use(attachUser);

// Get user notifications
router.get('/', asyncHandler(getNotifications));

// Get unread count
router.get('/unread-count', asyncHandler(getUnreadCount));

// Mark notification as read
router.put('/:id/read', asyncHandler(markAsRead));

// Mark all notifications as read
router.put('/read-all', asyncHandler(markAllAsRead));

// Delete notification
router.delete('/:id', asyncHandler(deleteNotification));

// Clear all notifications
router.delete('/', asyncHandler(clearAllNotifications));

export default router;
// Notification Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get user's notifications
export const getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, unreadOnly } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = { userId: BigInt(req.currentUser.id) };
  if (unreadOnly === 'true') where.isRead = false;

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' }
    }),
    prisma.notification.count({ where })
  ]);

  res.json({
    success: true,
    data: {
      notifications,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

// Get unread count
export const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await prisma.notification.count({
    where: { userId: BigInt(req.currentUser.id), isRead: false }
  });

  res.json({ success: true, data: { unreadCount: count } });
});

// Mark notification as read
export const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await prisma.notification.update({
    where: { id: BigInt(id), userId: BigInt(req.currentUser.id) },
    data: { isRead: true, readAt: new Date() }
  });

  res.json({ success: true, message: 'Notification marked as read' });
});

// Mark all notifications as read
export const markAllAsRead = asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: BigInt(req.currentUser.id), isRead: false },
    data: { isRead: true, readAt: new Date() }
  });

  res.json({ success: true, message: 'All notifications marked as read' });
});

// Delete notification
export const deleteNotification = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await prisma.notification.delete({
    where: { id: BigInt(id), userId: BigInt(req.currentUser.id) }
  }).catch(() => {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  });

  res.json({ success: true, message: 'Notification deleted' });
});

// Clear all notifications
export const clearAllNotifications = asyncHandler(async (req, res) => {
  await prisma.notification.deleteMany({
    where: { userId: BigInt(req.currentUser.id) }
  });

  res.json({ success: true, message: 'All notifications cleared' });
});
import * as db from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get user notifications
export const getNotifications = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { page = 1, limit = 20, unreadOnly = false, type } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = 'WHERE user_id = ?';
  const params = [userId];

  if (unreadOnly === 'true') {
    whereClause += ' AND is_read = FALSE';
  }

  if (type) {
    whereClause += ' AND type = ?';
    params.push(type);
  }

  const notifications = await db.query(
    `SELECT * FROM notifications ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
    [...params, parseInt(limit), offset]
  );

  // Parse JSON data field
  const parsedNotifications = notifications.map(n => ({
    ...n,
    data: n.data ? JSON.parse(n.data) : null
  }));

  const countResult = await db.queryOne(
    `SELECT COUNT(*) as total FROM notifications ${whereClause}`,
    params
  );

  res.json({
    success: true,
    data: {
      notifications: parsedNotifications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult?.total || 0,
        totalPages: Math.ceil((countResult?.total || 0) / limit)
      }
    }
  });
});

// Mark notification as read
export const markAsRead = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { id } = req.params;

  const result = await db.query(
    `UPDATE notifications SET is_read = TRUE, read_at = NOW() WHERE id = ? AND user_id = ?`,
    [id, userId]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  }

  res.json({ success: true, message: 'Notification marked as read' });
});

// Mark all notifications as read
export const markAllAsRead = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  await db.query(
    `UPDATE notifications SET is_read = TRUE, read_at = NOW() WHERE user_id = ? AND is_read = FALSE`,
    [userId]
  );

  res.json({ success: true, message: 'All notifications marked as read' });
});

// Delete notification
export const deleteNotification = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { id } = req.params;

  const result = await db.query(
    `DELETE FROM notifications WHERE id = ? AND user_id = ?`,
    [id, userId]
  );

  if (result.affectedRows === 0) {
    throw new AppError('Notification not found', 404, 'NOTIFICATION_NOT_FOUND');
  }

  res.json({ success: true, message: 'Notification deleted' });
});

// Clear all notifications
export const clearAllNotifications = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  await db.query(
    `DELETE FROM notifications WHERE user_id = ?`,
    [userId]
  );

  res.json({ success: true, message: 'All notifications cleared' });
});

// Get unread count
export const getUnreadCount = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const result = await db.queryOne(
    `SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = FALSE`,
    [userId]
  );

  res.json({
    success: true,
    data: { count: result?.count || 0 }
  });
});

// Create notification (internal use)
export const createNotification = async (userId, type, title, message, data = null) => {
  await db.query(
    `INSERT INTO notifications (user_id, type, title, message, data)
     VALUES (?, ?, ?, ?, ?)`,
    [userId, type, title, message, data ? JSON.stringify(data) : null]
  );

  // Emit via Socket.io
  // Note: This would need the io instance passed or accessed globally
};

export default {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications,
  getUnreadCount,
  createNotification
};
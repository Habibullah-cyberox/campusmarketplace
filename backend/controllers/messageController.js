import * as db from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get or create conversation between two users (optionally about a listing)
export const getOrCreateConversation = asyncHandler(async (req, res) => {
  const { userId: currentUserId } = req.user;
  const { receiverId, listingId } = req.body;

  if (!receiverId) {
    throw new AppError('Receiver ID is required', 400, 'RECEIVER_REQUIRED');
  }

  if (parseInt(receiverId) === currentUserId) {
    throw new AppError('Cannot start conversation with yourself', 400, 'SELF_CONVERSATION');
  }

  // Check if receiver exists and is active
  const receiver = await db.queryOne(
    `SELECT id, full_name, profile_image FROM users WHERE id = ? AND is_active = TRUE AND is_banned = FALSE`,
    [receiverId]
  );

  if (!receiver) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Check if listing exists (if provided)
  if (listingId) {
    const listing = await db.queryOne(
      `SELECT id, title, seller_id, status FROM listings WHERE id = ?`,
      [listingId]
    );
    if (!listing) {
      throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
    }
    // Prevent messaging yourself about your own listing
    if (listing.seller_id === currentUserId) {
      throw new AppError('Cannot message yourself about your own listing', 400, 'SELF_LISTING');
    }
  }

  // Get or create conversation
  let conversation = await db.queryOne(
    `SELECT c.*,
      CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END as other_user_id,
      u.full_name as other_user_name,
      u.profile_image as other_user_image,
      l.title as listing_title,
      l.slug as listing_slug,
      li.image_url as listing_image
     FROM conversations c
     JOIN users u ON u.id = CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END
     LEFT JOIN listings l ON c.listing_id = l.id
     LEFT JOIN listing_images li ON l.id = li.listing_id AND li.is_primary = TRUE
     WHERE ((c.user1_id = ? AND c.user2_id = ?) OR (c.user1_id = ? AND c.user2_id = ?))
     AND (c.listing_id = ? OR (c.listing_id IS NULL AND ? IS NULL))
     LIMIT 1`,
    [currentUserId, currentUserId, currentUserId, receiverId, receiverId, currentUserId, listingId, listingId]
  );

  if (!conversation) {
    const result = await db.query(
      `INSERT INTO conversations (user1_id, user2_id, listing_id) VALUES (?, ?, ?)`,
      [Math.min(currentUserId, receiverId), Math.max(currentUserId, receiverId), listingId || null]
    );
    conversation = await db.queryOne(
      `SELECT c.*,
        CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END as other_user_id,
        u.full_name as other_user_name,
        u.profile_image as other_user_image,
        l.title as listing_title,
        l.slug as listing_slug,
        li.image_url as listing_image
       FROM conversations c
       JOIN users u ON u.id = CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END
       LEFT JOIN listings l ON c.listing_id = l.id
       LEFT JOIN listing_images li ON l.id = li.listing_id AND li.is_primary = TRUE
       WHERE c.id = ?`,
      [currentUserId, result.insertId]
    );
  }

  res.json({
    success: true,
    data: { conversation }
  });
});

// Get user's conversations
export const getConversations = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  const conversations = await db.query(
    `SELECT c.*,
      CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END as other_user_id,
      u.full_name as other_user_name,
      u.profile_image as other_user_image,
      u.university_id as other_user_university_id,
      u.department as other_user_department,
      u.is_verified as other_user_verified,
      l.title as listing_title,
      l.slug as listing_slug,
      li.image_url as listing_image,
      m.message as last_message,
      m.message_type as last_message_type,
      m.created_at as last_message_time,
      m.is_read as last_message_read
     FROM conversations c
     JOIN users u ON u.id = CASE WHEN c.user1_id = ? THEN c.user2_id ELSE c.user1_id END
     LEFT JOIN listings l ON c.listing_id = l.id
     LEFT JOIN listing_images li ON l.id = li.listing_id AND li.is_primary = TRUE
     LEFT JOIN messages m ON c.last_message_id = m.id
     WHERE c.user1_id = ? OR c.user2_id = ?
     ORDER BY c.last_message_at DESC
     LIMIT ? OFFSET ?`,
    [userId, userId, userId, userId, parseInt(limit), offset]
  );

  // Get total count
  const countResult = await db.queryOne(
    `SELECT COUNT(*) as total FROM conversations WHERE user1_id = ? OR user2_id = ?`,
    [userId, userId]
  );

  // Get unread counts for each conversation
  for (const conv of conversations) {
    const unreadCount = await db.queryOne(
      `SELECT COUNT(*) as count FROM messages WHERE conversation_id = ? AND receiver_id = ? AND is_read = FALSE`,
      [conv.id, userId]
    );
    conv.unread_count = unreadCount?.count || 0;
  }

  res.json({
    success: true,
    data: {
      conversations,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult?.total || 0,
        totalPages: Math.ceil((countResult?.total || 0) / limit)
      }
    }
  });
});

// Get messages for a conversation
export const getMessages = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { conversationId } = req.params;
  const { page = 1, limit = 50 } = req.query;
  const offset = (page - 1) * limit;

  // Verify user is part of conversation
  const conversation = await db.queryOne(
    `SELECT * FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)`,
    [conversationId, userId, userId]
  );

  if (!conversation) {
    throw new AppError('Conversation not found', 404, 'CONVERSATION_NOT_FOUND');
  }

  const messages = await db.query(
    `SELECT m.*, u.full_name as sender_name, u.profile_image as sender_image
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     WHERE m.conversation_id = ?
     ORDER BY m.created_at DESC
     LIMIT ? OFFSET ?`,
    [conversationId, parseInt(limit), offset]
  );

  // Mark messages as read
  await db.query(
    `UPDATE messages SET is_read = TRUE, read_at = NOW() WHERE conversation_id = ? AND receiver_id = ? AND is_read = FALSE`,
    [conversationId, userId]
  );

  // Reset unread count for this user
  await db.query(
    `UPDATE conversations SET
      user1_unread_count = CASE WHEN user1_id = ? THEN 0 ELSE user1_unread_count END,
      user2_unread_count = CASE WHEN user2_id = ? THEN 0 ELSE user2_unread_count END
     WHERE id = ?`,
    [userId, userId, conversationId]
  );

  res.json({
    success: true,
    data: {
      messages: messages.reverse(), // Return in chronological order
      conversation
    }
  });
});

// Send a message
export const sendMessage = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { conversationId } = req.params;
  const { message, messageType = 'text' } = req.body;

  if (!message || !message.trim()) {
    throw new AppError('Message cannot be empty', 400, 'EMPTY_MESSAGE');
  }

  // Verify conversation exists and user is part of it
  const conversation = await db.queryOne(
    `SELECT * FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)`,
    [conversationId, userId, userId]
  );

  if (!conversation) {
    throw new AppError('Conversation not found', 404, 'CONVERSATION_NOT_FOUND');
  }

  const receiverId = conversation.user1_id === userId ? conversation.user2_id : conversation.user1_id;

  // Check if receiver is blocked/banned
  const receiver = await db.queryOne(
    `SELECT is_active, is_banned FROM users WHERE id = ?`,
    [receiverId]
  );

  if (!receiver || !receiver.is_active || receiver.is_banned) {
    throw new AppError('Cannot send message to this user', 403, 'RECEIVER_UNAVAILABLE');
  }

  // Check rate limiting (max 50 messages per day per conversation)
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const messageCount = await db.queryOne(
    `SELECT COUNT(*) as count FROM messages
     WHERE conversation_id = ? AND sender_id = ? AND created_at >= ?`,
    [conversationId, userId, todayStart]
  );

  if (messageCount.count >= 50) {
    throw new AppError('Daily message limit reached for this conversation', 429, 'RATE_LIMIT');
  }

  // Create message
  const result = await db.query(
    `INSERT INTO messages (conversation_id, sender_id, receiver_id, listing_id, message, message_type)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [conversationId, userId, receiverId, conversation.listing_id, message.trim(), messageType]
  );

  const newMessage = await db.queryOne(
    `SELECT m.*, u.full_name as sender_name, u.profile_image as sender_image
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     WHERE m.id = ?`,
    [result.insertId]
  );

  // Update conversation last message
  await db.query(
    `UPDATE conversations SET
      last_message_id = ?,
      last_message_at = NOW(),
      user1_unread_count = CASE WHEN user1_id = ? THEN user1_unread_count + 1 ELSE user1_unread_count END,
      user2_unread_count = CASE WHEN user2_id = ? THEN user2_unread_count + 1 ELSE user2_unread_count END
     WHERE id = ?`,
    [result.insertId, receiverId, receiverId, conversationId]
  );

  // Create notification for receiver
  await db.query(
    `INSERT INTO notifications (user_id, type, title, message, data)
     VALUES (?, 'message', 'New Message', ?, ?)`,
    [receiverId, `New message from ${req.currentUser.full_name}`, JSON.stringify({ conversationId, listingId: conversation.listing_id })]
  );

  // Emit via Socket.io
  const io = req.app.get('io');
  if (io) {
    io.to(`conversation:${conversationId}`).emit('new_message', newMessage);
    io.to(`user:${receiverId}`).emit('notification', {
      type: 'message',
      conversationId,
      message: newMessage
    });
  }

  res.status(201).json({
    success: true,
    message: 'Message sent',
    data: { message: newMessage }
  });
});

// Mark conversation as read
export const markAsRead = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { conversationId } = req.params;

  const conversation = await db.queryOne(
    `SELECT * FROM conversations WHERE id = ? AND (user1_id = ? OR user2_id = ?)`,
    [conversationId, userId, userId]
  );

  if (!conversation) {
    throw new AppError('Conversation not found', 404, 'CONVERSATION_NOT_FOUND');
  }

  await db.query(
    `UPDATE messages SET is_read = TRUE, read_at = NOW() WHERE conversation_id = ? AND receiver_id = ? AND is_read = FALSE`,
    [conversationId, userId]
  );

  await db.query(
    `UPDATE conversations SET
      user1_unread_count = CASE WHEN user1_id = ? THEN 0 ELSE user1_unread_count END,
      user2_unread_count = CASE WHEN user2_id = ? THEN 0 ELSE user2_unread_count END
     WHERE id = ?`,
    [userId, userId, conversationId]
  );

  res.json({ success: true, message: 'Messages marked as read' });
});

// Get unread message count
export const getUnreadCount = asyncHandler(async (req, res) => {
  const { userId } = req.user;

  const result = await db.queryOne(
    `SELECT
      (SELECT COUNT(*) FROM messages WHERE receiver_id = ? AND is_read = FALSE) as unread_messages,
      (SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = FALSE) as unread_notifications
    `,
    [userId, userId]
  );

  res.json({
    success: true,
    data: {
      unreadMessages: result?.unread_messages || 0,
      unreadNotifications: result?.unread_notifications || 0,
      total: (result?.unread_messages || 0) + (result?.unread_notifications || 0)
    }
  });
});

// Send offer message (special type for price negotiation)
export const sendOffer = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { conversationId } = req.params;
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    throw new AppError('Valid offer amount required', 400, 'INVALID_OFFER');
  }

  const conversation = await db.queryOne(
    `SELECT c.*, l.price as listing_price, l.title as listing_title
     FROM conversations c
     JOIN listings l ON c.listing_id = l.id
     WHERE c.id = ? AND (c.user1_id = ? OR c.user2_id = ?)`,
    [conversationId, userId, userId]
  );

  if (!conversation) {
    throw new AppError('Conversation not found or not related to a listing', 404, 'INVALID_CONVERSATION');
  }

  if (amount > conversation.listing_price) {
    throw new AppError('Offer cannot exceed listing price', 400, 'OFFER_TOO_HIGH');
  }

  const receiverId = conversation.user1_id === userId ? conversation.user2_id : conversation.user1_id;

  const messageText = `Offer: ৳${amount.toLocaleString()} for "${conversation.listing_title}"`;

  const result = await db.query(
    `INSERT INTO messages (conversation_id, sender_id, receiver_id, listing_id, message, message_type)
     VALUES (?, ?, ?, ?, ?, 'offer')`,
    [conversationId, userId, receiverId, conversation.listing_id, messageText]
  );

  const newMessage = await db.queryOne(
    `SELECT m.*, u.full_name as sender_name, u.profile_image as sender_image
     FROM messages m
     JOIN users u ON m.sender_id = u.id
     WHERE m.id = ?`,
    [result.insertId]
  );

  // Update conversation
  await db.query(
    `UPDATE conversations SET
      last_message_id = ?,
      last_message_at = NOW(),
      user1_unread_count = CASE WHEN user1_id = ? THEN user1_unread_count + 1 ELSE user1_unread_count END,
      user2_unread_count = CASE WHEN user2_id = ? THEN user2_unread_count + 1 ELSE user2_unread_count END
     WHERE id = ?`,
    [result.insertId, receiverId, receiverId, conversationId]
  );

  // Create notification
  await db.query(
    `INSERT INTO notifications (user_id, type, title, message, data)
     VALUES (?, 'message', 'New Offer Received', ?, ?)`,
    [receiverId, `${req.currentUser.full_name} made an offer of ৳${amount.toLocaleString()}`, JSON.stringify({ conversationId, offerAmount: amount })]
  );

  // Emit via Socket.io
  const io = req.app.get('io');
  if (io) {
    io.to(`conversation:${conversationId}`).emit('new_message', newMessage);
    io.to(`user:${receiverId}`).emit('notification', {
      type: 'offer',
      conversationId,
      message: newMessage
    });
  }

  res.status(201).json({
    success: true,
    message: 'Offer sent',
    data: { message: newMessage }
  });
});
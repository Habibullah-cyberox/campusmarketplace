/**
 * Socket.io Real-time Handler
 * Handles: Real-time chat, notifications, typing indicators, online status
 */

import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';

const JWT_SECRET = process.env.JWT_SECRET;

// Store connected users: userId -> Set of socketIds
const connectedUsers = new Map();

// Store user info per socket: socketId -> { userId, userData }
const socketUserMap = new Map();

// Store typing users per conversation: conversationId -> Set of userIds
const typingUsers = new Map();

// Socket.io instance reference
let ioInstance = null;

export function initializeSocket(io) {
  ioInstance = io;

  // Authentication middleware for Socket.io
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, JWT_SECRET);

      // Attach user to socket
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      socket.userEmail = decoded.email;

      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.userId;
    console.log(`🔌 User connected: ${userId} (${socket.id})`);

    // Register user connection
    if (!connectedUsers.has(userId)) {
      connectedUsers.set(userId, new Set());
    }
    connectedUsers.get(userId).add(socket.id);

    socketUserMap.set(socket.id, {
      userId,
      role: socket.userRole,
      email: socket.userEmail
    });

    // Join user's personal room for notifications
    socket.join(`user:${userId}`);

    // Update online status
    broadcastUserStatus(userId, true);

    // Handle joining conversation room
    socket.on('join_conversation', (conversationId) => {
      socket.join(`conversation:${conversationId}`);
      console.log(`User ${userId} joined conversation ${conversationId}`);
    });

    // Handle leaving conversation room
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
      // Remove from typing users
      if (typingUsers.has(conversationId)) {
        typingUsers.get(conversationId).delete(userId);
        broadcastTypingStatus(conversationId, userId, false);
      }
    });

    // Handle typing indicator
    socket.on('typing', (data) => {
      const { conversationId, isTyping } = data;

      if (!conversationId) return;

      if (!typingUsers.has(conversationId)) {
        typingUsers.set(conversationId, new Set());
      }

      if (isTyping) {
        typingUsers.get(conversationId).add(userId);
      } else {
        typingUsers.get(conversationId).delete(userId);
      }

      // Broadcast to others in conversation
      socket.to(`conversation:${conversationId}`).emit('user_typing', {
        conversationId,
        userId,
        isTyping
      });
    });

    // Handle marking messages as read
    socket.on('mark_read', (data) => {
      const { conversationId } = data;
      if (conversationId) {
        socket.to(`conversation:${conversationId}`).emit('messages_read', {
          conversationId,
          readBy: userId,
          readAt: new Date().toISOString()
        });
      }
    });

    // Handle new message (client sends after REST API call)
    socket.on('send_message', (data) => {
      const { conversationId, message } = data;
      if (conversationId && message) {
        // Broadcast to conversation room
        socket.to(`conversation:${conversationId}`).emit('new_message', {
          ...message,
          sentAt: new Date().toISOString()
        });
      }
    });

    // Handle offer sent
    socket.on('send_offer', (data) => {
      const { conversationId, offer } = data;
      if (conversationId && offer) {
        socket.to(`conversation:${conversationId}`).emit('new_offer', {
          ...offer,
          sentAt: new Date().toISOString()
        });
      }
    });

    // Handle disconnection
    socket.on('disconnect', (reason) => {
      console.log(`🔌 User disconnected: ${userId} (${socket.id}) - ${reason}`);

      // Remove socket from user's connections
      if (connectedUsers.has(userId)) {
        connectedUsers.get(userId).delete(socket.id);

        // If no more connections for this user, mark as offline
        if (connectedUsers.get(userId).size === 0) {
          connectedUsers.delete(userId);
          broadcastUserStatus(userId, false);

          // Clean up typing status
          typingUsers.forEach((users, conversationId) => {
            if (users.has(userId)) {
              users.delete(userId);
              broadcastTypingStatus(conversationId, userId, false);
            }
          });
        }
      }

      socketUserMap.delete(socket.id);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`Socket error for user ${userId}:`, error);
    });
  });

  // Periodic cleanup of stale connections
  setInterval(() => {
    // Socket.io handles ping/pong automatically
  }, 30000);

  return {
    sendNotification,
    sendMessageToConversation,
    isUserOnline,
    getOnlineUsersCount,
    getConnectedUsers: () => connectedUsers,
    getTypingUsers: () => typingUsers
  };
}

// Helper: Broadcast user online/offline status
function broadcastUserStatus(userId, isOnline) {
  if (ioInstance) {
    ioInstance.emit('user_status', { userId, isOnline, lastSeen: isOnline ? null : new Date().toISOString() });
  }
}

// Helper: Broadcast typing status
function broadcastTypingStatus(conversationId, userId, isTyping) {
  if (ioInstance) {
    ioInstance.to(`conversation:${conversationId}`).emit('user_typing', {
      conversationId,
      userId,
      isTyping
    });
  }
}

// Helper: Send notification to user
export function sendNotification(userId, notification) {
  if (ioInstance) {
    ioInstance.to(`user:${userId}`).emit('notification', notification);
  }
}

// Helper: Send message to conversation
export function sendMessageToConversation(conversationId, message) {
  if (ioInstance) {
    ioInstance.to(`conversation:${conversationId}`).emit('new_message', message);
  }
}

// Helper: Check if user is online
export function isUserOnline(userId) {
  return connectedUsers.has(userId) && connectedUsers.get(userId).size > 0;
}

// Helper: Get online users count
export function getOnlineUsersCount() {
  return connectedUsers.size;
}

export default { initializeSocket };
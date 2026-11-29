// Socket.io Configuration for CampusMarket
import jwt from 'jsonwebtoken';
import { prisma } from './config/database.js';

// Store connected users
const connectedUsers = new Map(); // userId -> { socketId, userData }

// Initialize Socket.io
export function initializeSocket(io) {
  // Authentication middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await prisma.user.findUnique({
        where: { id: BigInt(decoded.id) },
        select: { id: true, fullName: true, email: true, role: true, profileImage: true, isVerified: true }
      });

      if (!user || !user.isVerified) {
        return next(new Error('User not found or not verified'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user.id.toString();
    console.log(`🔌 User connected: ${socket.user.fullName} (${userId})`);

    // Store user connection
    connectedUsers.set(userId, {
      socketId: socket.id,
      userData: socket.user
    });

    // Join user's personal room
    socket.join(`user:${userId}`);

    // Join conversation rooms
    socket.on('join-conversation', (conversationId) => {
      socket.join(`conversation:${conversationId}`);
      console.log(`User ${userId} joined conversation ${conversationId}`);
    });

    socket.on('leave-conversation', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
    });

    // Handle new message
    socket.on('send-message', async (data) => {
      try {
        const { conversationId, listingId, message, messageType = 'TEXT' } = data;
        const senderId = BigInt(userId);

        let conversation;

        if (conversationId) {
          conversation = await prisma.conversation.findUnique({
            where: { id: BigInt(conversationId) }
          });
        } else if (listingId) {
          const listing = await prisma.listing.findUnique({
            where: { id: BigInt(listingId) }
          });

          if (!listing) {
            return socket.emit('error', { message: 'Listing not found' });
          }

          if (listing.sellerId === senderId) {
            return socket.emit('error', { message: 'Cannot message yourself' });
          }

          conversation = await prisma.conversation.findFirst({
            where: {
              listingId: BigInt(listingId),
              OR: [
                { user1Id: senderId, user2Id: listing.sellerId },
                { user1Id: listing.sellerId, user2Id: senderId }
              ]
            }
          });

          if (!conversation) {
            conversation = await prisma.conversation.create({
              data: {
                user1Id: senderId < listing.sellerId ? senderId : listing.sellerId,
                user2Id: senderId < listing.sellerId ? listing.sellerId : senderId,
                listingId: BigInt(listingId)
              }
            });
          }
        }

        if (!conversation) {
          return socket.emit('error', { message: 'Conversation not found' });
        }

        const receiverId = conversation.user1Id === senderId ? conversation.user2Id : conversation.user1Id;

        // Create message
        const newMessage = await prisma.message.create({
          data: {
            conversationId: conversation.id,
            senderId,
            receiverId,
            listingId: conversation.listingId,
            message,
            messageType: messageType.toUpperCase()
          },
          include: {
            sender: { select: { id: true, fullName: true, profileImage: true } }
          }
        });

        // Update conversation
        const isUser1 = conversation.user1Id === receiverId;
        await prisma.conversation.update({
          where: { id: conversation.id },
          data: {
            lastMessageId: newMessage.id,
            lastMessageAt: new Date(),
            user1UnreadCount: isUser1 ? { increment: 1 } : undefined,
            user2UnreadCount: !isUser1 ? { increment: 1 } : undefined
          }
        });

        // Emit to conversation room
        io.to(`conversation:${conversation.id}`).emit('new-message', {
          message: newMessage,
          conversationId: conversation.id
        });

        // Send notification to receiver if offline
        const receiverConnection = connectedUsers.get(receiverId.toString());
        if (!receiverConnection) {
          await prisma.notification.create({
            data: {
              userId: receiverId,
              type: 'MESSAGE',
              title: 'New Message',
              message: `${socket.user.fullName} sent you a message`,
              data: { conversationId: conversation.id, listingId: conversation.listingId }
            }
          });
        }

        socket.emit('message-sent', { message: newMessage });
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing-start', (conversationId) => {
      socket.to(`conversation:${conversationId}`).emit('user-typing', {
        userId,
        userName: socket.user.fullName
      });
    });

    socket.on('typing-stop', (conversationId) => {
      socket.to(`conversation:${conversationId}`).emit('user-stopped-typing', {
        userId
      });
    });

    // Mark messages as read
    socket.on('mark-read', async (conversationId) => {
      try {
        await prisma.message.updateMany({
          where: { conversationId: BigInt(conversationId), receiverId: BigInt(userId), isRead: false },
          data: { isRead: true, readAt: new Date() }
        });

        const conversation = await prisma.conversation.findUnique({
          where: { id: BigInt(conversationId) }
        });

        if (conversation) {
          if (conversation.user1Id === BigInt(userId)) {
            await prisma.conversation.update({ where: { id: BigInt(conversationId) }, data: { user1UnreadCount: 0 } });
          } else {
            await prisma.conversation.update({ where: { id: BigInt(conversationId) }, data: { user2UnreadCount: 0 } });
          }
        }

        io.to(`conversation:${conversationId}`).emit('messages-read', { userId, conversationId });
      } catch (error) {
        console.error('Mark read error:', error);
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.user.fullName} (${userId})`);
      connectedUsers.delete(userId);
    });
  });

  // Helper functions for other parts of the app
  io.emitToUser = (userId, event, data) => {
    io.to(`user:${userId}`).emit(event, data);
  };

  io.emitToConversation = (conversationId, event, data) => {
    io.to(`conversation:${conversationId}`).emit(event, data);
  };

  io.notifyUser = async (userId, notification) => {
    io.to(`user:${userId}`).emit('notification', notification);
  };

  return io;
}

// Export connected users map for checking online status
export function getConnectedUsers() {
  return connectedUsers;
}

export function isUserOnline(userId) {
  return connectedUsers.has(userId.toString());
}

export function getUserSocketId(userId) {
  const user = connectedUsers.get(userId.toString());
  return user?.socketId;
}
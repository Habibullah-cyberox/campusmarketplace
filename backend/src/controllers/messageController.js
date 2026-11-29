// Message Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get user's conversations
export const getConversations = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const userId = BigInt(req.currentUser.id);

  const [conversations, total] = await Promise.all([
    prisma.conversation.findMany({
      where: {
        OR: [{ user1Id: userId }, { user2Id: userId }]
      },
      skip,
      take,
      orderBy: { lastMessageAt: 'desc' },
      include: {
        listing: { select: { id: true, title: true, images: { where: { isPrimary: true }, take: 1 } } },
        user1: { select: { id: true, fullName: true, profileImage: true, isVerified: true } },
        user2: { select: { id: true, fullName: true, profileImage: true, isVerified: true } },
        messages: {
          where: { isRead: false, receiverId: userId },
          select: { id: true },
          take: 1
        }
      }
    }),
    prisma.conversation.count({
      where: { OR: [{ user1Id: userId }, { user2Id: userId }] }
    })
  ]);

  // Format conversations for current user
  const formatted = conversations.map(conv => {
    const isUser1 = conv.user1Id === userId;
    const otherUser = isUser1 ? conv.user2 : conv.user1;
    const unreadCount = isUser1 ? conv.user1UnreadCount : conv.user2UnreadCount;
    const lastMessage = conv.messages[0] || conv.messages[conv.messages.length - 1];

    return {
      id: conv.id,
      listing: conv.listing,
      partner: otherUser,
      unreadCount,
      lastMessageAt: conv.lastMessageAt,
      lastMessage: lastMessage?.message
    };
  });

  res.json({
    success: true,
    data: {
      conversations: formatted,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

// Get conversation messages
export const getMessages = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 50 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const userId = BigInt(req.currentUser.id);

  const conversation = await prisma.conversation.findUnique({
    where: { id: BigInt(id) },
    include: {
      listing: { select: { id: true, title: true, images: { where: { isPrimary: true }, take: 1 } } },
      user1: { select: { id: true, fullName: true, profileImage: true } },
      user2: { select: { id: true, fullName: true, profileImage: true } }
    }
  });

  if (!conversation) {
    throw new AppError('Conversation not found', 404, 'CONVERSATION_NOT_FOUND');
  }

  if (conversation.user1Id !== userId && conversation.user2Id !== userId) {
    throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
  }

  const [messages, total] = await Promise.all([
    prisma.message.findMany({
      where: { conversationId: BigInt(id) },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        sender: { select: { id: true, fullName: true, profileImage: true } }
      }
    }),
    prisma.message.count({ where: { conversationId: BigInt(id) } })
  ]);

  // Mark messages as read
  await prisma.message.updateMany({
    where: { conversationId: BigInt(id), receiverId: userId, isRead: false },
    data: { isRead: true, readAt: new Date() }
  });

  // Reset unread count
  if (conversation.user1Id === userId) {
    await prisma.conversation.update({ where: { id: BigInt(id) }, data: { user1UnreadCount: 0 } });
  } else {
    await prisma.conversation.update({ where: { id: BigInt(id) }, data: { user2UnreadCount: 0 } });
  }

  res.json({
    success: true,
    data: {
      messages: messages.reverse(),
      conversation: {
        id: conversation.id,
        listing: conversation.listing,
        partner: conversation.user1Id === userId ? conversation.user2 : conversation.user1
      },
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

// Send message
export const sendMessage = asyncHandler(async (req, res) => {
  const { conversationId, listingId, message, messageType = 'TEXT' } = req.body;
  const senderId = BigInt(req.currentUser.id);

  let conversation;

  if (conversationId) {
    conversation = await prisma.conversation.findUnique({
      where: { id: BigInt(conversationId) },
      include: { user1: true, user2: true, listing: true }
    });

    if (!conversation) {
      throw new AppError('Conversation not found', 404, 'CONVERSATION_NOT_FOUND');
    }

    if (conversation.user1Id !== senderId && conversation.user2Id !== senderId) {
      throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
    }
  } else if (listingId) {
    const listing = await prisma.listing.findUnique({
      where: { id: BigInt(listingId) }
    });

    if (!listing) {
      throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
    }

    if (listing.sellerId === senderId) {
      throw new AppError('Cannot message yourself about your own listing', 400, 'OWN_LISTING');
    }

    // Find or create conversation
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
  } else {
    throw new AppError('Conversation ID or Listing ID required', 400, 'MISSING_PARAMS');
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
    include: { sender: { select: { id: true, fullName: true, profileImage: true } } }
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

  // Create notification
  await prisma.notification.create({
    data: {
      userId: receiverId,
      type: 'MESSAGE',
      title: 'New Message',
      message: `${req.currentUser.fullName} sent you a message`,
      data: { conversationId: conversation.id, listingId: conversation.listingId }
    }
  });

  res.status(201).json({
    success: true,
    message: 'Message sent',
    data: { message: newMessage }
  });
});

// Start conversation (for listings)
export const startConversation = asyncHandler(async (req, res) => {
  const { listingId, message } = req.body;
  const senderId = BigInt(req.currentUser.id);

  const listing = await prisma.listing.findUnique({
    where: { id: BigInt(listingId) }
  });

  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (listing.sellerId === senderId) {
    throw new AppError('Cannot message yourself about your own listing', 400, 'OWN_LISTING');
  }

  // Find or create conversation
  let conversation = await prisma.conversation.findFirst({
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

  const receiverId = conversation.user1Id === senderId ? conversation.user2Id : conversation.user1Id;

  // Create first message if provided
  if (message) {
    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId,
        receiverId,
        listingId: BigInt(listingId),
        message,
        messageType: 'TEXT'
      }
    });

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        lastMessageAt: new Date(),
        user1UnreadCount: conversation.user1Id === receiverId ? { increment: 1 } : undefined,
        user2UnreadCount: conversation.user2Id === receiverId ? { increment: 1 } : undefined
      }
    });

    await prisma.notification.create({
      data: {
        userId: receiverId,
        type: 'MESSAGE',
        title: 'New Message',
        message: `${req.currentUser.fullName} sent you a message`,
        data: { conversationId: conversation.id, listingId }
      }
    });
  }

  res.json({
    success: true,
    data: {
      conversation: {
        id: conversation.id,
        listing: { id: listing.id, title: listing.title },
        partner: { id: listing.sellerId, fullName: listing.seller?.fullName }
      }
    }
  });
});

// Get unread message count
export const getUnreadCount = asyncHandler(async (req, res) => {
  const userId = BigInt(req.currentUser.id);

  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ user1Id: userId }, { user2Id: userId }] },
    select: { user1UnreadCount: true, user2UnreadCount: true, user1Id: true, user2Id: true }
  });

  const totalUnread = conversations.reduce((sum, conv) => {
    return sum + (conv.user1Id === userId ? conv.user1UnreadCount : conv.user2UnreadCount);
  }, 0);

  res.json({ success: true, data: { unreadCount: totalUnread } });
});
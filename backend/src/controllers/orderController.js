// Order Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Create order from cart
export const createOrder = asyncHandler(async (req, res) => {
  const { items, paymentMethod, shippingAddress, shippingPhone, notes, deliveryLocation } = req.body;
  const buyerId = req.currentUser.id;

  if (!items || items.length === 0) {
    throw new AppError('No items in order', 400, 'EMPTY_ORDER');
  }

  // Validate items and calculate totals
  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const listing = await prisma.listing.findUnique({
      where: { id: BigInt(item.listingId) },
      include: { seller: true }
    });

    if (!listing) {
      throw new AppError(`Listing ${item.listingId} not found`, 404, 'LISTING_NOT_FOUND');
    }

    if (listing.status !== 'PUBLISHED') {
      throw new AppError(`Listing "${listing.title}" is not available`, 400, 'LISTING_UNAVAILABLE');
    }

    if (listing.sellerId === BigInt(buyerId)) {
      throw new AppError('Cannot purchase your own listing', 400, 'OWN_LISTING');
    }

    const quantity = item.quantity || 1;
    const itemTotal = Number(listing.price) * quantity;
    subtotal += itemTotal;

    orderItems.push({
      listingId: listing.id,
      quantity,
      unitPrice: listing.price,
      totalPrice: itemTotal,
      sellerId: listing.sellerId
    });
  }

  // Calculate fees
  const platformFeePercent = 5; // Default 5%
  const platformFee = Math.round(subtotal * platformFeePercent / 100);
  const shippingFee = 120; // Fixed shipping fee
  const totalAmount = subtotal + shippingFee + platformFee;

  // Create order
  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      buyerId: BigInt(buyerId),
      sellerId: orderItems[0].sellerId, // Assuming single seller for now
      status: 'PENDING',
      subtotal,
      shippingFee,
      platformFee,
      totalAmount,
      paymentMethod: paymentMethod || 'CASH_ON_DELIVERY',
      paymentStatus: paymentMethod === 'CASH_ON_DELIVERY' ? 'PENDING' : 'PENDING',
      shippingAddress: shippingAddress || deliveryLocation || 'Campus Meeting Point',
      shippingPhone: shippingPhone || req.currentUser.phone || '',
      notes,
      items: {
        create: orderItems.map(item => ({
          listingId: item.listingId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice
        }))
      }
    },
    include: {
      items: { include: { listing: { include: { images: { where: { isPrimary: true }, take: 1 } } } } },
      buyer: { select: { fullName: true, email: true, phone: true } },
      seller: { select: { fullName: true, email: true, phone: true } }
    }
  });

  // Create notifications
  await Promise.all([
    prisma.notification.create({
      data: {
        userId: BigInt(buyerId),
        type: 'ORDER',
        title: 'Order Placed',
        message: `Your order ${order.orderNumber} has been placed successfully.`,
        data: { orderId: order.id }
      }
    }),
    prisma.notification.create({
      data: {
        userId: orderItems[0].sellerId,
        type: 'ORDER',
        title: 'New Order Received',
        message: `You received a new order ${order.orderNumber}.`,
        data: { orderId: order.id }
      }
    })
  ]);

  // Clear cart items that were ordered
  await prisma.cartItem.deleteMany({
    where: {
      cart: { userId: BigInt(buyerId) },
      listingId: { in: orderItems.map(i => i.listingId) }
    }
  });

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: { order }
  });
});

// Get buyer's orders
export const getMyOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = { buyerId: BigInt(req.currentUser.id) };
  if (status && status !== 'all') where.status = status.toUpperCase();

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { listing: { include: { images: { where: { isPrimary: true }, take: 1 } } } } },
        seller: { select: { fullName: true, universityId: true, profileImage: true } }
      }
    }),
    prisma.order.count({ where })
  ]);

  res.json({
    success: true,
    data: {
      orders,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

// Get seller's orders
export const getSellerOrders = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  // Check seller role
  if (!['SELLER', 'BOTH'].includes(req.currentUser.marketplaceRole)) {
    throw new AppError('Seller role required', 403, 'SELLER_ROLE_REQUIRED');
  }

  const where = { sellerId: BigInt(req.currentUser.id) };
  if (status && status !== 'all') where.status = status.toUpperCase();

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { listing: { include: { images: { where: { isPrimary: true }, take: 1 } } } } },
        buyer: { select: { fullName: true, universityId: true, profileImage: true } }
      }
    }),
    prisma.order.count({ where })
  ]);

  res.json({
    success: true,
    data: {
      orders,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

// Get single order
export const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const order = await prisma.order.findUnique({
    where: { id: BigInt(id) },
    include: {
      items: { include: { listing: { include: { images: true } } } },
      buyer: { select: { fullName: true, email: true, phone: true, universityId: true, profileImage: true } },
      seller: { select: { fullName: true, email: true, phone: true, universityId: true, profileImage: true } },
      payments: true
    }
  });

  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  // Check authorization
  if (order.buyerId !== BigInt(req.currentUser.id) &&
      order.sellerId !== BigInt(req.currentUser.id) &&
      req.currentUser.role !== 'ADMIN') {
    throw new AppError('Not authorized to view this order', 403, 'UNAUTHORIZED');
  }

  res.json({ success: true, data: { order } });
});

// Update order status (Seller)
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const order = await prisma.order.findUnique({
    where: { id: BigInt(id) }
  });

  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  if (order.sellerId !== BigInt(req.currentUser.id)) {
    throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
  }

  // Validate status transition
  const validTransitions = {
    PENDING: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['PROCESSING', 'CANCELLED'],
    PROCESSING: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: [],
    CANCELLED: [],
    REFUNDED: [],
    DISPUTED: []
  };

  if (!validTransitions[order.status]?.includes(status.toUpperCase())) {
    throw new AppError(`Cannot transition from ${order.status} to ${status}`, 400, 'INVALID_STATUS_TRANSITION');
  }

  const updateData = { status: status.toUpperCase() };
  if (status === 'CONFIRMED') updateData.confirmedAt = new Date();
  if (status === 'SHIPPED') updateData.shippedAt = new Date();
  if (status === 'DELIVERED') updateData.deliveredAt = new Date();
  if (status === 'CANCELLED') updateData.cancelledAt = new Date();

  const updated = await prisma.order.update({
    where: { id: BigInt(id) },
    data: updateData,
    include: {
      items: { include: { listing: true } },
      buyer: { select: { fullName: true, email: true, phone: true } },
      seller: { select: { fullName: true, email: true, phone: true } }
    }
  });

  // Notify buyer
  await prisma.notification.create({
    data: {
      userId: order.buyerId,
      type: 'ORDER',
      title: 'Order Status Updated',
      message: `Your order ${order.orderNumber} is now ${status.toLowerCase()}.`,
      data: { orderId: order.id, status: status.toUpperCase() }
    }
  });

  res.json({ success: true, message: 'Order status updated', data: { order: updated } });
});

// Cancel order (Buyer)
export const cancelOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  const order = await prisma.order.findUnique({
    where: { id: BigInt(id) }
  });

  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  if (order.buyerId !== BigInt(req.currentUser.id)) {
    throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
  }

  if (!['PENDING', 'CONFIRMED'].includes(order.status)) {
    throw new AppError('Cannot cancel order in current status', 400, 'CANNOT_CANCEL');
  }

  const updated = await prisma.order.update({
    where: { id: BigInt(id) },
    data: {
      status: 'CANCELLED',
      cancelledBy: BigInt(req.currentUser.id),
      cancelledReason: reason,
      cancelledAt: new Date()
    }
  });

  // Notify seller
  await prisma.notification.create({
    data: {
      userId: order.sellerId,
      type: 'ORDER',
      title: 'Order Cancelled',
      message: `Order ${order.orderNumber} has been cancelled by the buyer.`,
      data: { orderId: order.id }
    }
  });

  res.json({ success: true, message: 'Order cancelled', data: { order: updated } });
});

function generateOrderNumber() {
  return 'ORD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
}
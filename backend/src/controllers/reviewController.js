// Review Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Create review
export const createReview = asyncHandler(async (req, res) => {
  const { orderId, rating, comment } = req.body;
  const reviewerId = BigInt(req.currentUser.id);

  // Verify order exists and belongs to user
  const order = await prisma.order.findUnique({
    where: { id: BigInt(orderId) },
    include: { items: { include: { listing: true } } }
  });

  if (!order) {
    throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');
  }

  if (order.buyerId !== reviewerId) {
    throw new AppError('Not authorized to review this order', 403, 'UNAUTHORIZED');
  }

  if (order.status !== 'DELIVERED') {
    throw new AppError('Can only review delivered orders', 400, 'ORDER_NOT_DELIVERED');
  }

  // Check if already reviewed
  const existingReview = await prisma.review.findUnique({
    where: { orderId_reviewerId: { orderId: BigInt(orderId), reviewerId } }
  });

  if (existingReview) {
    throw new AppError('Already reviewed this order', 400, 'ALREADY_REVIEWED');
  }

  // Determine reviewee (seller)
  const revieweeId = order.sellerId;
  const listingId = order.items[0]?.listingId;

  if (!listingId) {
    throw new AppError('No listing found in order', 400, 'NO_LISTING');
  }

  // Create review
  const review = await prisma.review.create({
    data: {
      orderId: BigInt(orderId),
      reviewerId,
      revieweeId,
      listingId,
      rating: parseInt(rating),
      comment,
      isVerifiedPurchase: true
    },
    include: {
      reviewer: { select: { fullName: true, profileImage: true } },
      listing: { select: { title: true } }
    }
  });

  // Update seller's average rating
  await updateSellerRating(revieweeId);

  // Notify seller
  await prisma.notification.create({
    data: {
      userId: revieweeId,
      type: 'REVIEW',
      title: 'New Review Received',
      message: `${req.currentUser.fullName} left you a ${rating}-star review!`,
      data: { reviewId: review.id, listingId }
    }
  });

  res.status(201).json({ success: true, message: 'Review submitted', data: { review } });
});

// Get reviews for a listing
export const getListingReviews = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { listingId: BigInt(id) },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        reviewer: { select: { fullName: true, profileImage: true, universityId: true } },
        reviewee: { select: { fullName: true } }
      }
    }),
    prisma.review.count({ where: { listingId: BigInt(id) } })
  ]);

  // Calculate rating distribution
  const ratingStats = await prisma.review.groupBy({
    by: ['rating'],
    where: { listingId: BigInt(id) },
    _count: true
  });

  const avgRating = await prisma.review.aggregate({
    where: { listingId: BigInt(id) },
    _avg: { rating: true }
  });

  res.json({
    success: true,
    data: {
      reviews,
      stats: {
        average: avgRating._avg.rating || 0,
        total: total,
        distribution: ratingStats.reduce((acc, r) => {
          acc[r.rating] = r._count;
          return acc;
        }, {})
      },
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

// Get reviews for a seller
export const getSellerReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const sellerId = BigInt(req.currentUser.id);

  // Check seller role
  if (!['SELLER', 'BOTH'].includes(req.currentUser.marketplaceRole)) {
    throw new AppError('Seller role required', 403, 'SELLER_ROLE_REQUIRED');
  }

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { revieweeId: sellerId },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        reviewer: { select: { fullName: true, profileImage: true } },
        listing: { select: { title: true } },
        order: { select: { orderNumber: true } }
      }
    }),
    prisma.review.count({ where: { revieweeId: sellerId } })
  ]);

  res.json({
    success: true,
    data: {
      reviews,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

// Reply to review (Seller)
export const replyToReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reply } = req.body;

  const review = await prisma.review.findUnique({
    where: { id: BigInt(id) },
    include: { listing: true }
  });

  if (!review) {
    throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
  }

  if (review.revieweeId !== BigInt(req.currentUser.id)) {
    throw new AppError('Not authorized to reply', 403, 'UNAUTHORIZED');
  }

  if (review.sellerReply) {
    throw new AppError('Already replied to this review', 400, 'ALREADY_REPLIED');
  }

  const updated = await prisma.review.update({
    where: { id: BigInt(id) },
    data: { sellerReply: reply, repliedAt: new Date() },
    include: { reviewer: { select: { fullName: true, email: true } } }
  });

  // Notify reviewer
  await prisma.notification.create({
    data: {
      userId: review.reviewerId,
      type: 'REVIEW',
      title: 'Seller Replied to Your Review',
      message: 'The seller has replied to your review.',
      data: { reviewId: review.id }
    }
  });

  res.json({ success: true, message: 'Reply posted', data: { review: updated } });
});

// Update review (Reviewer - within 24 hours)
export const updateReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rating, comment } = req.body;
  const reviewerId = BigInt(req.currentUser.id);

  const review = await prisma.review.findUnique({
    where: { id: BigInt(id) }
  });

  if (!review) {
    throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
  }

  if (review.reviewerId !== reviewerId) {
    throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
  }

  // Check if within 24 hours
  const hoursSinceCreation = (Date.now() - review.createdAt.getTime()) / (1000 * 60 * 60);
  if (hoursSinceCreation > 24) {
    throw new AppError('Cannot update review after 24 hours', 400, 'UPDATE_WINDOW_EXPIRED');
  }

  const updated = await prisma.review.update({
    where: { id: BigInt(id) },
    data: { rating: parseInt(rating), comment },
    include: { reviewer: { select: { fullName: true } } }
  });

  // Update seller's average rating
  await updateSellerRating(review.revieweeId);

  res.json({ success: true, message: 'Review updated', data: { review: updated } });
});

// Delete review (Reviewer - within 24 hours, or Admin)
export const deleteReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const reviewerId = BigInt(req.currentUser.id);

  const review = await prisma.review.findUnique({
    where: { id: BigInt(id) }
  });

  if (!review) {
    throw new AppError('Review not found', 404, 'REVIEW_NOT_FOUND');
  }

  if (review.reviewerId !== reviewerId && req.currentUser.role !== 'ADMIN') {
    throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
  }

  // Check if within 24 hours (unless admin)
  if (req.currentUser.role !== 'ADMIN') {
    const hoursSinceCreation = (Date.now() - review.createdAt.getTime()) / (1000 * 60 * 60);
    if (hoursSinceCreation > 24) {
      throw new AppError('Cannot delete review after 24 hours', 400, 'DELETE_WINDOW_EXPIRED');
    }
  }

  await prisma.review.delete({ where: { id: BigInt(id) } });

  // Update seller's average rating
  await updateSellerRating(review.revieweeId);

  res.json({ success: true, message: 'Review deleted' });
});

async function updateSellerRating(sellerId) {
  const stats = await prisma.review.aggregate({
    where: { revieweeId: sellerId },
    _avg: { rating: true },
    _count: true
  });

  // Could store this in user profile or compute on demand
  console.log(`Updated rating for seller ${sellerId}: ${stats._avg.rating} (${stats._count} reviews)`);
}
// Favorite Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Get user's favorites
export const getFavorites = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const [favorites, total] = await Promise.all([
    prisma.favorite.findMany({
      where: { userId: BigInt(req.currentUser.id) },
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        listing: {
          include: {
            images: { where: { isPrimary: true }, take: 1 },
            category: { select: { name: true, slug: true } },
            seller: { select: { fullName: true, universityId: true, profileImage: true } }
          }
        }
      }
    }),
    prisma.favorite.count({ where: { userId: BigInt(req.currentUser.id) } })
  ]);

  res.json({
    success: true,
    data: {
      favorites,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

// Add to favorites
export const addToFavorites = asyncHandler(async (req, res) => {
  const { listingId } = req.body;

  const listing = await prisma.listing.findUnique({
    where: { id: BigInt(listingId) }
  });

  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (listing.status !== 'PUBLISHED') {
    throw new AppError('Listing is not available', 400, 'LISTING_UNAVAILABLE');
  }

  const favorite = await prisma.favorite.upsert({
    where: { userId_listingId: { userId: BigInt(req.currentUser.id), listingId: BigInt(listingId) } },
    create: { userId: BigInt(req.currentUser.id), listingId: BigInt(listingId) },
    update: {}
  });

  res.json({ success: true, message: 'Added to favorites', data: { favorite } });
});

// Remove from favorites
export const removeFromFavorites = asyncHandler(async (req, res) => {
  const { listingId } = req.params;

  await prisma.favorite.delete({
    where: { userId_listingId: { userId: BigInt(req.currentUser.id), listingId: BigInt(listingId) } }
  }).catch(() => {
    throw new AppError('Not in favorites', 404, 'NOT_IN_FAVORITES');
  });

  res.json({ success: true, message: 'Removed from favorites' });
});

// Check if listing is favorited
export const checkFavorite = asyncHandler(async (req, res) => {
  const { listingId } = req.params;

  const favorite = await prisma.favorite.findUnique({
    where: { userId_listingId: { userId: BigInt(req.currentUser.id), listingId: BigInt(listingId) } }
  });

  res.json({ success: true, data: { isFavorited: !!favorite } });
});
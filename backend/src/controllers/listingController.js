// Listing Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Create a new listing
export const createListing = asyncHandler(async (req, res) => {
  const {
    title,
    categoryId,
    description,
    price,
    originalPrice,
    condition,
    department,
    isNegotiable,
    isFeatured,
    images
  } = req.body;

  const sellerId = req.currentUser.id;

  // Verify category exists
  const category = await prisma.category.findUnique({
    where: { id: parseInt(categoryId) }
  });

  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  // Check if user can be seller
  if (!['SELLER', 'BOTH'].includes(req.currentUser.marketplaceRole)) {
    throw new AppError('You need to activate seller role to create listings', 403, 'SELLER_ROLE_REQUIRED');
  }

  // Create listing
  const listing = await prisma.listing.create({
    data: {
      sellerId: BigInt(sellerId),
      categoryId: parseInt(categoryId),
      title,
      slug: generateSlug(title),
      description,
      price: parseFloat(price),
      originalPrice: originalPrice ? parseFloat(originalPrice) : null,
      condition: condition.toUpperCase(),
      department,
      isNegotiable: isNegotiable ?? true,
      isFeatured: isFeatured ?? false,
      status: 'PENDING',
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      images: images && images.length > 0 ? {
        create: images.map((img, index) => ({
          imageUrl: img,
          altText: `${title} - Image ${index + 1}`,
          sortOrder: index,
          isPrimary: index === 0
        }))
      } : undefined
    },
    include: {
      images: true,
      category: true,
      seller: {
        select: {
          id: true,
          fullName: true,
          universityId: true,
          department: true,
          profileImage: true,
          isVerified: true
        }
      }
    }
  });

  // Create audit log
  await createAuditLog(req.currentUser.id, 'CREATE_LISTING', 'listing', listing.id, null, listing);

  res.status(201).json({
    success: true,
    message: 'Listing created successfully. Pending review.',
    data: { listing }
  });
});

// Get all listings with filters
export const getListings = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    category,
    department,
    condition,
    minPrice,
    maxPrice,
    search,
    sort = 'newest',
    featured,
    status = 'PUBLISHED'
  } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  // Build where clause
  const where = {
    status: status,
    expiresAt: { gt: new Date() }
  };

  if (category) where.categoryId = parseInt(category);
  if (department) where.department = department;
  if (condition) where.condition = condition.toUpperCase();
  if (featured === 'true') where.isFeatured = true;
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = parseFloat(minPrice);
    if (maxPrice) where.price.lte = parseFloat(maxPrice);
  }
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } }
    ];
  }

  // Build order by
  let orderBy = { createdAt: 'desc' };
  switch (sort) {
    case 'price-low': orderBy = { price: 'asc' }; break;
    case 'price-high': orderBy = { price: 'desc' }; break;
    case 'popular': orderBy = { viewsCount: 'desc' }; break;
    case 'oldest': orderBy = { createdAt: 'asc' }; break;
    default: orderBy = { createdAt: 'desc' };
  }

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      skip,
      take,
      orderBy,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        category: { select: { id: true, name: true, slug: true, icon: true } },
        seller: {
          select: {
            id: true,
            fullName: true,
            universityId: true,
            department: true,
            profileImage: true,
            isVerified: true
          }
        }
      }
    }),
    prisma.listing.count({ where })
  ]);

  res.json({
    success: true,
    data: {
      listings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// Get single listing by ID
export const getListingById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const listing = await prisma.listing.findUnique({
    where: { id: BigInt(id) },
    include: {
      images: { orderBy: { sortOrder: 'asc' } },
      category: true,
      seller: {
        select: {
          id: true,
          fullName: true,
          universityId: true,
          department: true,
          profileImage: true,
          isVerified: true,
          createdAt: true,
          _count: { select: { listings: { where: { status: 'PUBLISHED' } } } }
        }
      }
    }
  });

  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  // Increment views
  await prisma.listing.update({
    where: { id: BigInt(id) },
    data: { viewsCount: { increment: 1 } }
  });

  // Get related listings
  const related = await prisma.listing.findMany({
    where: {
      categoryId: listing.categoryId,
      id: { not: BigInt(id) },
      status: 'PUBLISHED',
      expiresAt: { gt: new Date() }
    },
    take: 4,
    include: {
      images: { where: { isPrimary: true }, take: 1 },
      category: true
    }
  });

  res.json({
    success: true,
    data: { listing, related }
  });
});

// Update listing
export const updateListing = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    title,
    categoryId,
    description,
    price,
    originalPrice,
    condition,
    department,
    isNegotiable,
    isFeatured,
    images
  } = req.body;

  const listing = await prisma.listing.findUnique({
    where: { id: BigInt(id) }
  });

  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  // Check ownership
  if (listing.sellerId !== BigInt(req.currentUser.id) && req.currentUser.role !== 'ADMIN') {
    throw new AppError('Not authorized to update this listing', 403, 'UNAUTHORIZED');
  }

  // Store old data for audit
  const oldData = { ...listing };

  const updated = await prisma.listing.update({
    where: { id: BigInt(id) },
    data: {
      title,
      categoryId: categoryId ? parseInt(categoryId) : undefined,
      description,
      price: price ? parseFloat(price) : undefined,
      originalPrice: originalPrice ? parseFloat(originalPrice) : undefined,
      condition: condition ? condition.toUpperCase() : undefined,
      department,
      isNegotiable,
      isFeatured,
      slug: title ? generateSlug(title) : undefined,
      images: images ? {
        deleteMany: {},
        create: images.map((img, index) => ({
          imageUrl: img,
          altText: `${title || listing.title} - Image ${index + 1}`,
          sortOrder: index,
          isPrimary: index === 0
        }))
      } : undefined
    },
    include: { images: true }
  });

  await createAuditLog(req.currentUser.id, 'UPDATE_LISTING', 'listing', BigInt(id), oldData, updated);

  res.json({
    success: true,
    message: 'Listing updated successfully',
    data: { listing: updated }
  });
});

// Delete listing
export const deleteListing = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const listing = await prisma.listing.findUnique({
    where: { id: BigInt(id) }
  });

  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (listing.sellerId !== BigInt(req.currentUser.id) && req.currentUser.role !== 'ADMIN') {
    throw new AppError('Not authorized to delete this listing', 403, 'UNAUTHORIZED');
  }

  // Check if listing has active orders
  const activeOrders = await prisma.order.count({
    where: {
      items: { some: { listingId: BigInt(id) } },
      status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING'] }
    }
  });

  if (activeOrders > 0) {
    throw new AppError('Cannot delete listing with active orders', 400, 'ACTIVE_ORDERS_EXIST');
  }

  await prisma.listing.delete({ where: { id: BigInt(id) } });

  await createAuditLog(req.currentUser.id, 'DELETE_LISTING', 'listing', BigInt(id), listing, null);

  res.json({ success: true, message: 'Listing deleted successfully' });
});

// Mark listing as sold
export const markAsSold = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { buyerId, soldPrice } = req.body;

  const listing = await prisma.listing.findUnique({
    where: { id: BigInt(id) },
    include: { seller: true }
  });

  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (listing.sellerId !== BigInt(req.currentUser.id)) {
    throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
  }

  if (listing.status === 'SOLD') {
    throw new AppError('Listing already sold', 400, 'ALREADY_SOLD');
  }

  // Create order
  const order = await prisma.order.create({
    data: {
      orderNumber: generateOrderNumber(),
      buyerId: BigInt(buyerId),
      sellerId: listing.sellerId,
      status: 'DELIVERED',
      subtotal: soldPrice || listing.price,
      shippingFee: 120,
      platformFee: Math.round((soldPrice || listing.price) * 0.05),
      totalAmount: (soldPrice || listing.price) + 120 + Math.round((soldPrice || listing.price) * 0.05),
      paymentMethod: 'CASH_ON_DELIVERY',
      paymentStatus: 'PAID',
      shippingAddress: 'Campus Meeting Point',
      shippingPhone: req.currentUser.phone || '',
      confirmedAt: new Date(),
      deliveredAt: new Date(),
      items: {
        create: {
          listingId: listing.id,
          quantity: 1,
          unitPrice: soldPrice || listing.price,
          totalPrice: soldPrice || listing.price
        }
      }
    }
  });

  // Update listing
  const updated = await prisma.listing.update({
    where: { id: BigInt(id) },
    data: {
      status: 'SOLD',
      soldAt: new Date(),
      soldPrice: soldPrice || listing.price
    }
  });

  // Notify buyer
  await prisma.notification.create({
    data: {
      userId: BigInt(buyerId),
      type: 'ORDER',
      title: 'Purchase Complete',
      message: `You have successfully purchased "${listing.title}"`,
      data: { orderId: order.id, listingId: listing.id }
    }
  });

  res.json({
    success: true,
    message: 'Listing marked as sold',
    data: { listing: updated, order }
  });
});

// Toggle featured status
export const toggleFeatured = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const listing = await prisma.listing.findUnique({
    where: { id: BigInt(id) }
  });

  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (listing.sellerId !== BigInt(req.currentUser.id)) {
    throw new AppError('Not authorized', 403, 'UNAUTHORIZED');
  }

  const updated = await prisma.listing.update({
    where: { id: BigInt(id) },
    data: { isFeatured: !listing.isFeatured }
  });

  res.json({
    success: true,
    message: updated.isFeatured ? 'Listing marked as featured' : 'Featured status removed',
    data: { listing: updated }
  });
});

// Get user's listings
export const getMyListings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, status } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = { sellerId: BigInt(req.currentUser.id) };
  if (status && status !== 'all') where.status = status.toUpperCase();

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        category: { select: { name: true, slug: true } }
      }
    }),
    prisma.listing.count({ where })
  ]);

  res.json({
    success: true,
    data: {
      listings,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

// Helper functions
function generateSlug(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    + '-' + Date.now().toString(36);
}

function generateOrderNumber() {
  return 'ORD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 6).toUpperCase();
}

async function createAuditLog(userId, action, entityType, entityId, oldData, newData) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: BigInt(userId),
        action,
        entityType,
        entityId: BigInt(entityId),
        oldData: oldData ? JSON.parse(JSON.stringify(oldData)) : null,
        newData: newData ? JSON.parse(JSON.stringify(newData)) : null
      }
    });
  } catch (e) {
    console.error('Audit log failed:', e);
  }
}
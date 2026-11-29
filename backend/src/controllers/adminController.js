// Admin Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import bcrypt from 'bcrypt';

// Admin Dashboard Stats
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalListings,
    totalOrders,
    totalRevenue,
    pendingListings,
    pendingReports,
    recentUsers,
    recentListings
  ] = await Promise.all([
    prisma.user.count(),
    prisma.listing.count(),
    prisma.order.count(),
    prisma.order.aggregate({ where: { paymentStatus: 'PAID' }, _sum: { totalAmount: true } }),
    prisma.listing.count({ where: { status: 'PENDING' } }),
    prisma.report.count({ where: { status: 'PENDING' } }),
    prisma.user.findMany({ take: 5, orderBy: { createdAt: 'desc' }, select: { id: true, fullName: true, email: true, role: true, isVerified: true, isActive: true, createdAt: true } }),
    prisma.listing.findMany({ take: 5, orderBy: { createdAt: 'desc' }, include: { seller: { select: { fullName: true } }, category: { select: { name: true } } } })
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalListings,
        totalOrders,
        totalRevenue: totalRevenue._sum.totalAmount || 0,
        pendingListings,
        pendingReports
      },
      recentUsers,
      recentListings
    }
  });
});

// User Management
export const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, search, status } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {};
  if (role) where.role = role.toUpperCase();
  if (status === 'active') where.isActive = true;
  if (status === 'inactive') where.isActive = false;
  if (status === 'banned') where.isBanned = true;
  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { universityId: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true, fullName: true, email: true, universityId: true,
        role: true, department: true, isVerified: true, isActive: true,
        isBanned: true, marketplaceRole: true, createdAt: true,
        _count: { select: { listings: true, ordersAsBuyer: true, ordersAsSeller: true } }
      }
    }),
    prisma.user.count({ where })
  ]);

  res.json({
    success: true,
    data: {
      users,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) }
    }
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id: BigInt(id) },
    include: {
      listings: { take: 5, orderBy: { createdAt: 'desc' } },
      ordersAsBuyer: { take: 5, orderBy: { createdAt: 'desc' } },
      ordersAsSeller: { take: 5, orderBy: { createdAt: 'desc' } },
      reviewsReceived: { take: 5, orderBy: { createdAt: 'desc' } }
    }
  });

  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  const { passwordHash, ...userWithoutPassword } = user;
  res.json({ success: true, data: { user: userWithoutPassword } });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { fullName, phone, department, role, marketplaceRole, isActive, isBanned, banReason } = req.body;

  const user = await prisma.user.findUnique({ where: { id: BigInt(id) } });
  if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');

  const updated = await prisma.user.update({
    where: { id: BigInt(id) },
    data: { fullName, phone, department, role: role?.toUpperCase(), marketplaceRole: marketplaceRole?.toUpperCase(), isActive, isBanned, banReason }
  });

  const { passwordHash, ...userWithoutPassword } = updated;
  res.json({ success: true, message: 'User updated', data: { user: userWithoutPassword } });
});

export const banUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  const user = await prisma.user.findUnique({ where: { id: BigInt(id) } });
  if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');

  if (user.role === 'ADMIN') throw new AppError('Cannot ban admin user', 400, 'CANNOT_BAN_ADMIN');

  await prisma.user.update({
    where: { id: BigInt(id) },
    data: { isBanned: true, banReason: reason, isActive: false }
  });

  // Revoke all sessions
  await prisma.session.deleteMany({ where: { userId: BigInt(id) } });

  res.json({ success: true, message: 'User banned' });
});

export const unbanUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  await prisma.user.update({
    where: { id: BigInt(id) },
    data: { isBanned: false, banReason: null, isActive: true }
  });

  res.json({ success: true, message: 'User unbanned' });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({ where: { id: BigInt(id) } });
  if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');

  if (user.role === 'ADMIN') throw new AppError('Cannot delete admin user', 400, 'CANNOT_DELETE_ADMIN');

  await prisma.user.delete({ where: { id: BigInt(id) } });
  res.json({ success: true, message: 'User deleted' });
});

// Listing Moderation
export const getPendingListings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const [listings, total] = await Promise.all([
    prisma.listing.findMany({
      where: { status: 'PENDING' },
      skip,
      take,
      orderBy: { createdAt: 'asc' },
      include: {
        seller: { select: { fullName: true, email: true, universityId: true } },
        category: true,
        images: { where: { isPrimary: true }, take: 1 }
      }
    }),
    prisma.listing.count({ where: { status: 'PENDING' } })
  ]);

  res.json({
    success: true,
    data: { listings, pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) } }
  });
});

export const approveListing = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const listing = await prisma.listing.update({
    where: { id: BigInt(id) },
    data: { status: 'PUBLISHED', publishedAt: new Date() }
  });

  // Notify seller
  await prisma.notification.create({
    data: {
      userId: listing.sellerId,
      type: 'LISTING',
      title: 'Listing Approved',
      message: `Your listing "${listing.title}" has been approved and is now live.`,
      data: { listingId: listing.id }
    }
  });

  res.json({ success: true, message: 'Listing approved', data: { listing } });
});

export const rejectListing = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  const listing = await prisma.listing.update({
    where: { id: BigInt(id) },
    data: { status: 'REJECTED', rejectionReason: reason }
  });

  // Notify seller
  await prisma.notification.create({
    data: {
      userId: listing.sellerId,
      type: 'LISTING',
      title: 'Listing Rejected',
      message: `Your listing "${listing.title}" was rejected: ${reason}`,
      data: { listingId: listing.id }
    }
  });

  res.json({ success: true, message: 'Listing rejected', data: { listing } });
});

// Category Management
export const createCategory = asyncHandler(async (req, res) => {
  const { name, slug, icon, description, image, parentId, sortOrder } = req.body;

  const category = await prisma.category.create({
    data: { name, slug: slug || name.toLowerCase().replace(/\s+/g, '-'), icon, description, image, parentId: parentId ? parseInt(parentId) : null, sortOrder: sortOrder || 0 }
  });

  res.status(201).json({ success: true, message: 'Category created', data: { category } });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, slug, icon, description, image, parentId, sortOrder, isActive } = req.body;

  const category = await prisma.category.update({
    where: { id: parseInt(id) },
    data: { name, slug, icon, description, image, parentId: parentId ? parseInt(parentId) : null, sortOrder, isActive }
  });

  res.json({ success: true, message: 'Category updated', data: { category } });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const childrenCount = await prisma.category.count({ where: { parentId: parseInt(id) } });
  const listingsCount = await prisma.listing.count({ where: { categoryId: parseInt(id) } });

  if (childrenCount > 0) throw new AppError('Cannot delete category with subcategories', 400, 'HAS_CHILDREN');
  if (listingsCount > 0) throw new AppError('Cannot delete category with listings', 400, 'HAS_LISTINGS');

  await prisma.category.delete({ where: { id: parseInt(id) } });
  res.json({ success: true, message: 'Category deleted' });
});

// Report Management
export const getReports = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {};
  if (status) where.status = status.toUpperCase();

  const [reports, total] = await Promise.all([
    prisma.report.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        reporter: { select: { fullName: true, email: true } },
        resolver: { select: { fullName: true } }
      }
    }),
    prisma.report.count({ where })
  ]);

  res.json({
    success: true,
    data: { reports, pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) } }
  });
});

export const updateReportStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, adminNotes } = req.body;

  const report = await prisma.report.update({
    where: { id: BigInt(id) },
    data: {
      status: status.toUpperCase(),
      adminNotes,
      resolvedBy: BigInt(req.currentUser.id),
      resolvedAt: new Date()
    }
  });

  res.json({ success: true, message: 'Report status updated', data: { report } });
});

// Settings Management
export const getSettings = asyncHandler(async (req, res) => {
  const settings = await prisma.setting.findMany({ orderBy: { key: 'asc' } });
  res.json({ success: true, data: { settings } });
});

export const updateSetting = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const { value, type, description, isPublic } = req.body;

  const setting = await prisma.setting.upsert({
    where: { key },
    update: { value, type, description, isPublic },
    create: { key, value, type: type || 'string', description, isPublic: isPublic || false }
  });

  res.json({ success: true, message: 'Setting updated', data: { setting } });
});

// Audit Logs
export const getAuditLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, action, userId } = req.query;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {};
  if (action) where.action = action.toUpperCase();
  if (userId) where.userId = BigInt(userId);

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { fullName: true, email: true } } }
    }),
    prisma.auditLog.count({ where })
  ]);

  res.json({
    success: true,
    data: { logs, pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / take) } }
  });
});
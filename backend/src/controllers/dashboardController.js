// Dashboard Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Buyer Dashboard
export const getBuyerDashboard = asyncHandler(async (req, res) => {
  const userId = BigInt(req.currentUser.id);

  // Get stats
  const [
    totalOrders,
    activeOrders,
    totalSpent,
    favoritesCount,
    recentOrders,
    recentActivity
  ] = await Promise.all([
    prisma.order.count({ where: { buyerId: userId } }),
    prisma.order.count({ where: { buyerId: userId, status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED'] } } }),
    prisma.order.aggregate({
      where: { buyerId: userId, paymentStatus: 'PAID' },
      _sum: { totalAmount: true }
    }),
    prisma.favorite.count({ where: { userId } }),
    prisma.order.findMany({
      where: { buyerId: userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { listing: { include: { images: { where: { isPrimary: true }, take: 1 } } } } },
        seller: { select: { fullName: true, profileImage: true } }
      }
    }),
    // Recent activity (orders, favorites, reviews)
    Promise.all([
      prisma.order.findMany({ where: { buyerId: userId }, take: 3, orderBy: { createdAt: 'desc' }, select: { id: true, orderNumber: true, createdAt: true, status: true, items: { select: { listing: { select: { title: true } } } } } }),
      prisma.favorite.findMany({ where: { userId }, take: 3, orderBy: { createdAt: 'desc' }, include: { listing: { select: { title: true } } } }),
      prisma.review.findMany({ where: { reviewerId: userId }, take: 3, orderBy: { createdAt: 'desc' }, include: { listing: { select: { title: true } } } })
    ])
  ]);

  const recentActivities = [
    ...recentActivity[0].map(o => ({ type: 'ORDER', title: 'Order Placed', meta: `${o.orderNumber} · ৳${o.items.reduce((sum, i) => sum + Number(i.listing?.price || 0), 0)}`, time: o.createdAt, icon: 'order' })),
    ...recentActivity[1].map(f => ({ type: 'FAVORITE', title: 'Added to Favorites', meta: f.listing.title, time: f.createdAt, icon: 'favorite' })),
    ...recentActivity[2].map(r => ({ type: 'REVIEW', title: 'Review Submitted', meta: `${r.rating}★ for ${r.listing.title}`, time: r.createdAt, icon: 'review' }))
  ].sort((a, b) => b.time.getTime() - a.time.getTime()).slice(0, 6);

  res.json({
    success: true,
    data: {
      stats: {
        totalOrders,
        activeOrders,
        totalSpent: totalSpent._sum.totalAmount || 0,
        favoritesCount
      },
      recentOrders,
      recentActivity: recentActivities
    }
  });
});

// Seller Dashboard
export const getSellerDashboard = asyncHandler(async (req, res) => {
  const userId = BigInt(req.currentUser.id);

  // Check seller role
  if (!['SELLER', 'BOTH'].includes(req.currentUser.marketplaceRole)) {
    throw new AppError('Seller role required', 403, 'SELLER_ROLE_REQUIRED');
  }

  const [
    activeListings,
    totalSales,
    totalEarnings,
    totalViews,
    recentOrders,
    recentListings,
    topProducts
  ] = await Promise.all([
    prisma.listing.count({ where: { sellerId: userId, status: 'PUBLISHED' } }),
    prisma.order.count({ where: { sellerId: userId, paymentStatus: 'PAID' } }),
    prisma.order.aggregate({
      where: { sellerId: userId, paymentStatus: 'PAID' },
      _sum: { totalAmount: true }
    }),
    prisma.listing.aggregate({
      where: { sellerId: userId },
      _sum: { viewsCount: true }
    }),
    prisma.order.findMany({
      where: { sellerId: userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        items: { include: { listing: { include: { images: { where: { isPrimary: true }, take: 1 } } } } },
        buyer: { select: { fullName: true, profileImage: true } }
      }
    }),
    prisma.listing.findMany({
      where: { sellerId: userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { images: { where: { isPrimary: true }, take: 1 }, category: true }
    }),
    prisma.listing.findMany({
      where: { sellerId: userId },
      take: 5,
      orderBy: { viewsCount: 'desc' },
      include: { category: true }
    })
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        activeListings,
        totalSales,
        totalEarnings: totalEarnings._sum.totalAmount || 0,
        totalViews: totalViews._sum.viewsCount || 0
      },
      recentOrders,
      recentListings,
      topProducts
    }
  });
});

// Seller Analytics - Charts Data
export const getSellerAnalytics = asyncHandler(async (req, res) => {
  const userId = BigInt(req.currentUser.id);
  const { period = 'monthly', days = 30 } = req.query;

  if (!['SELLER', 'BOTH'].includes(req.currentUser.marketplaceRole)) {
    throw new AppError('Seller role required', 403, 'SELLER_ROLE_REQUIRED');
  }

  const startDate = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);

  // Sales over time
  const salesData = await prisma.$queryRaw`
    SELECT DATE(created_at) as date, COUNT(*) as orders, COALESCE(SUM(total_amount), 0) as revenue
    FROM orders
    WHERE seller_id = ${userId}
      AND created_at >= ${startDate}
      AND payment_status = 'PAID'
    GROUP BY DATE(created_at)
    ORDER BY date
  `;

  // Top products
  const topProducts = await prisma.$queryRaw`
    SELECT l.id, l.title, l.price,
           COUNT(oi.id) as sales_count,
           COALESCE(SUM(oi.total_price), 0) as total_revenue
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    JOIN listings l ON oi.listing_id = l.id
    WHERE o.seller_id = ${userId}
      AND o.created_at >= ${startDate}
      AND o.payment_status = 'PAID'
    GROUP BY l.id
    ORDER BY sales_count DESC
    LIMIT 10
  `;

  // Views vs Sales
  const viewsVsSales = await prisma.listing.findMany({
    where: { sellerId: userId },
    select: { id: true, title: true, viewsCount: true,
      _count: { select: { orderItems: { where: { order: { paymentStatus: 'PAID', createdAt: { gte: startDate } } } } } }
    },
    orderBy: { viewsCount: 'desc' },
    take: 20
  });

  res.json({
    success: true,
    data: {
      salesData,
      topProducts,
      viewsVsSales: viewsVsSales.map(l => ({
        title: l.title,
        views: l.viewsCount,
        sales: l._count.orderItems
      }))
    }
  });
});

// Seller Earnings
export const getSellerEarnings = asyncHandler(async (req, res) => {
  const userId = BigInt(req.currentUser.id);
  const { period = 'monthly' } = req.query;

  if (!['SELLER', 'BOTH'].includes(req.currentUser.marketplaceRole)) {
    throw new AppError('Seller role required', 403, 'SELLER_ROLE_REQUIRED');
  }

  let dateFormat;
  let days;
  switch (period) {
    case 'daily': dateFormat = 'DATE'; days = 7; break;
    case 'weekly': dateFormat = 'YEARWEEK'; days = 28; break;
    case 'monthly': dateFormat = 'DATE_FORMAT(created_at, "%Y-%m")'; days = 90; break;
    default: dateFormat = 'DATE_FORMAT(created_at, "%Y-%m")'; days = 90;
  }

  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const earnings = await prisma.$queryRaw`
    SELECT ${dateFormat} as period,
           COUNT(*) as sales,
           COALESCE(SUM(total_amount), 0) as revenue
    FROM orders
    WHERE seller_id = ${userId}
      AND created_at >= ${startDate}
      AND payment_status = 'PAID'
    GROUP BY ${dateFormat}
    ORDER BY period
  `;

  res.json({ success: true, data: { earnings, period } });
});
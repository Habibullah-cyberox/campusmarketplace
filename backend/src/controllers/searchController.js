// Search Controller for CampusMarket
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Search listings
export const searchListings = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    department,
    condition,
    minPrice,
    maxPrice,
    featured,
    sort = 'relevance',
    page = 1,
    limit = 20
  } = req.query;

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  const where = {
    status: 'PUBLISHED',
    expiresAt: { gt: new Date() }
  };

  // Text search
  if (q && q.trim()) {
    where.OR = [
      { title: { contains: q.trim(), mode: 'insensitive' } },
      { description: { contains: q.trim(), mode: 'insensitive' } }
    ];
  }

  if (category) where.categoryId = parseInt(category);
  if (department) where.department = department;
  if (condition) where.condition = condition.toUpperCase();
  if (featured === 'true') where.isFeatured = true;
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = parseFloat(minPrice);
    if (maxPrice) where.price.lte = parseFloat(maxPrice);
  }

  let orderBy = { createdAt: 'desc' };
  switch (sort) {
    case 'price-low': orderBy = { price: 'asc' }; break;
    case 'price-high': orderBy = { price: 'desc' }; break;
    case 'newest': orderBy = { createdAt: 'desc' }; break;
    case 'popular': orderBy = { viewsCount: 'desc' }; break;
    case 'rating': orderBy = { reviews: { _count: 'desc' } }; break;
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
          select: { id: true, fullName: true, universityId: true, department: true, profileImage: true, isVerified: true }
        }
      }
    }),
    prisma.listing.count({ where })
  ]);

  res.json({
    success: true,
    data: {
      listings,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, totalPages: Math.ceil(total / parseInt(limit)) },
      query: { q, category, department, condition, minPrice, maxPrice, featured, sort }
    }
  });
});

// Get search suggestions
export const getSuggestions = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q || q.length < 2) {
    return res.json({ success: true, data: { suggestions: [] } });
  }

  const listings = await prisma.listing.findMany({
    where: {
      status: 'PUBLISHED',
      expiresAt: { gt: new Date() },
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } }
      ]
    },
    select: { title: true, category: { select: { name: true } } },
    take: 10
  });

  const categories = await prisma.category.findMany({
    where: {
      isActive: true,
      name: { contains: q, mode: 'insensitive' }
    },
    select: { name: true, slug: true },
    take: 5
  });

  // Extract unique titles
  const titleSuggestions = [...new Set(listings.map(l => l.title))].slice(0, 8);
  const categorySuggestions = categories.map(c => c.name);

  res.json({
    success: true,
    data: { suggestions: [...titleSuggestions, ...categorySuggestions] }
  });
});

// Get popular search terms
export const getPopularSearches = asyncHandler(async (req, res) => {
  // In a real app, this would come from search analytics
  // For now, return popular categories and recent trending
  const popularCategories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { listings: { _count: 'desc' } },
    take: 10,
    select: { name: true, slug: true, _count: { select: { listings: true } } }
  });

  const trendingListings = await prisma.listing.findMany({
    where: { status: 'PUBLISHED', expiresAt: { gt: new Date() } },
    orderBy: { viewsCount: 'desc' },
    take: 5,
    select: { title: true, viewsCount: true }
  });

  res.json({
    success: true,
    data: { popularCategories, trendingListings }
  });
});

// Get departments with listing counts
export const getDepartments = asyncHandler(async (req, res) => {
  const departments = await prisma.listing.groupBy({
    by: ['department'],
    where: { status: 'PUBLISHED', expiresAt: { gt: new Date() } },
    _count: { department: true },
    orderBy: { _count: { department: 'desc' } }
  });

  const formatted = departments.map(d => ({
    name: d.department,
    count: d._count.department
  }));

  res.json({ success: true, data: { departments: formatted } });
});
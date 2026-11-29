import * as db from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// Search suggestions
export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q || q.length < 2) {
    return res.json({ success: true, data: { suggestions: [] } });
  }

  // Get suggestions from listings titles and categories
  const suggestions = await db.query(
    `SELECT DISTINCT title as suggestion FROM listings
     WHERE status = 'published' AND title LIKE ?
     UNION
     SELECT DISTINCT name as suggestion FROM categories
     WHERE is_active = TRUE AND name LIKE ?
     UNION
     SELECT DISTINCT department as suggestion FROM listings
     WHERE status = 'published' AND department LIKE ?
     LIMIT 8`,
    [`%${q}%`, `%${q}%`, `%${q}%`]
  );

  res.json({
    success: true,
    data: {
      suggestions: suggestions.map(s => s.suggestion)
    }
  });
});

// Search listings with full-text search
export const searchListings = asyncHandler(async (req, res) => {
  const { q, category, department, condition, minPrice, maxPrice, featured, negotiable, sort, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = 'WHERE l.status = "published" AND l.expires_at > NOW()';
  const params = [];

  if (q) {
    whereClause += ' AND (MATCH(l.title, l.description) AGAINST(? IN BOOLEAN MODE) OR l.title LIKE ? OR l.description LIKE ?)';
    params.push(q, `%${q}%`, `%${q}%`);
  }

  if (category) {
    whereClause += ' AND c.slug = ?';
    params.push(category);
  }

  if (department) {
    whereClause += ' AND l.department = ?';
    params.push(department);
  }

  if (condition) {
    whereClause += ' AND l.condition = ?';
    params.push(condition);
  }

  if (minPrice) {
    whereClause += ' AND l.price >= ?';
    params.push(parseFloat(minPrice));
  }

  if (maxPrice) {
    whereClause += ' AND l.price <= ?';
    params.push(parseFloat(maxPrice));
  }

  if (featured === 'true') {
    whereClause += ' AND l.is_featured = TRUE';
  }

  if (negotiable === 'true') {
    whereClause += ' AND l.is_negotiable = TRUE';
  }

  // Sorting
  let orderBy = 'l.created_at DESC';
  switch (sort) {
    case 'oldest': orderBy = 'l.created_at ASC'; break;
    case 'price-low': orderBy = 'l.price ASC'; break;
    case 'price-high': orderBy = 'l.price DESC'; break;
    case 'popular': orderBy = 'l.views_count DESC'; break;
    case 'rating': orderBy = 'l.favorites_count DESC'; break;
  }

  // Get total count
  const countResult = await db.queryOne(
    `SELECT COUNT(*) as total FROM listings l
     JOIN categories c ON l.category_id = c.id
     ${whereClause}`,
    params
  );

  // Get listings
  const listings = await db.query(
    `SELECT l.*, c.name as category_name, c.slug as category_slug, c.icon as category_icon,
      u.full_name as seller_name, u.university_id as seller_university_id,
      u.department as seller_department, u.profile_image as seller_image,
      u.is_verified as seller_verified,
      (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = TRUE LIMIT 1) as primary_image
     FROM listings l
     JOIN categories c ON l.category_id = c.id
     JOIN users u ON l.seller_id = u.id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit), offset]
  );

  res.json({
    success: true,
    data: {
      listings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult?.total || 0,
        totalPages: Math.ceil((countResult?.total || 0) / limit)
      }
    }
  });
});

// Get recently viewed (requires auth)
export const getRecentlyViewed = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { limit = 10 } = req.query;

  const viewed = await db.query(
    `SELECT lv.*, l.title, l.price, l.condition, l.department,
      c.name as category_name, c.slug as category_slug,
      (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = TRUE LIMIT 1) as image
     FROM listing_views lv
     JOIN listings l ON lv.listing_id = l.id
     JOIN categories c ON l.category_id = c.id
     WHERE lv.user_id = ? AND l.status = 'published'
     ORDER BY lv.created_at DESC
     LIMIT ?`,
    [userId, parseInt(limit)]
  );

  res.json({ success: true, data: { recentlyViewed: viewed } });
});

// Track listing view
export const trackListingView = asyncHandler(async (req, res) => {
  const { userId } = req.user;
  const { listingId } = req.params;

  // Check if listing exists and is published
  const listing = await db.queryOne(
    `SELECT id FROM listings WHERE id = ? AND status = 'published'`,
    [listingId]
  );

  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  // Record view (ignore if duplicate within short time)
  const recentView = await db.queryOne(
    `SELECT id FROM listing_views WHERE listing_id = ? AND user_id = ? AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)`,
    [listingId, userId]
  );

  if (!recentView) {
    await db.query(
      `INSERT INTO listing_views (listing_id, user_id, ip_address, user_agent) VALUES (?, ?, ?, ?)`,
      [listingId, userId, req.ip, req.get('User-Agent')]
    );

    // Increment view count
    await db.query(`UPDATE listings SET views_count = views_count + 1 WHERE id = ?`, [listingId]);
  }

  res.json({ success: true });
});

// Get popular searches
export const getPopularSearches = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  // In production, this would come from a search_analytics table
  // For now, return popular categories
  const popular = await db.query(
    `SELECT c.name, c.slug, COUNT(l.id) as listing_count
     FROM categories c
     LEFT JOIN listings l ON c.id = l.category_id AND l.status = 'published'
     WHERE c.is_active = TRUE
     GROUP BY c.id
     ORDER BY listing_count DESC
     LIMIT ?`,
    [parseInt(limit)]
  );

  res.json({ success: true, data: { popularSearches: popular } });
});

export default {
  getSearchSuggestions,
  searchListings,
  getRecentlyViewed,
  trackListingView,
  getPopularSearches
};
import * as db from '../config/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import bcrypt from 'bcryptjs';

// ============================================
// USER MANAGEMENT
// ============================================

// Get all users with pagination and filters
export const getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, status, search, department } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = 'WHERE 1=1';
  const params = [];

  if (role) {
    whereClause += ' AND role = ?';
    params.push(role);
  }

  if (status === 'active') {
    whereClause += ' AND is_active = TRUE AND is_banned = FALSE';
  } else if (status === 'inactive') {
    whereClause += ' AND (is_active = FALSE OR is_banned = TRUE)';
  } else if (status === 'banned') {
    whereClause += ' AND is_banned = TRUE';
  } else if (status === 'unverified') {
    whereClause += ' AND is_verified = FALSE';
  }

  if (search) {
    whereClause += ' AND (full_name LIKE ? OR email LIKE ? OR university_id LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (department) {
    whereClause += ' AND department = ?';
    params.push(department);
  }

  const users = await db.query(
    `SELECT id, role, full_name, university_id, email, phone, department,
      profile_image, is_verified, is_active, is_banned, ban_reason,
      last_login_at, email_verified_at, created_at
     FROM users ${whereClause}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit), offset]
  );

  const countResult = await db.queryOne(
    `SELECT COUNT(*) as total FROM users ${whereClause}`,
    params
  );

  res.json({
    success: true,
    data: {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult?.total || 0,
        totalPages: Math.ceil((countResult?.total || 0) / limit)
      }
    }
  });
});

// Get user detail
export const getUserDetail = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await db.queryOne(
    `SELECT id, role, full_name, university_id, email, phone, department,
      profile_image, is_verified, is_active, is_banned, ban_reason,
      last_login_at, email_verified_at, created_at, updated_at
     FROM users WHERE id = ?`,
    [id]
  );

  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Get user stats
  const stats = await db.queryOne(
    `SELECT
      (SELECT COUNT(*) FROM listings WHERE seller_id = ? AND status = 'published') as active_listings,
      (SELECT COUNT(*) FROM listings WHERE seller_id = ? AND status = 'sold') as sold_listings,
      (SELECT COUNT(*) FROM listings WHERE seller_id = ? AND status = 'pending') as pending_listings,
      (SELECT COUNT(*) FROM orders WHERE buyer_id = ?) as total_orders,
      (SELECT COUNT(*) FROM favorites WHERE user_id = ?) as favorites_count,
      (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE buyer_id = ? AND payment_status = 'paid') as total_spent,
      (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE seller_id = ? AND payment_status = 'paid') as total_earnings,
      (SELECT AVG(rating) FROM reviews WHERE reviewee_id = ?) as avg_rating,
      (SELECT COUNT(*) FROM reviews WHERE reviewee_id = ?) as review_count
    `,
    [id, id, id, id, id, id, id, id]
  );

  // Get recent activity
  const recentListings = await db.query(
    `SELECT id, title, status, created_at FROM listings WHERE seller_id = ? ORDER BY created_at DESC LIMIT 5`,
    [id]
  );

  const recentOrders = await db.query(
    `SELECT o.id, o.order_number, o.status, o.total_amount, o.created_at
     FROM orders o WHERE o.buyer_id = ? OR o.seller_id = ?
     ORDER BY o.created_at DESC LIMIT 5`,
    [id, id]
  );

  res.json({
    success: true,
    data: { user, stats, recentListings, recentOrders }
  });
});

// Update user status (activate/deactivate/ban)
export const updateUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { action, reason } = req.body; // action: activate, deactivate, ban

  const user = await db.queryOne(`SELECT * FROM users WHERE id = ?`, [id]);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  if (user.role === 'admin') {
    throw new AppError('Cannot modify admin user', 403, 'ADMIN_PROTECTED');
  }

  let updateQuery = '';
  let notificationTitle = '';
  let notificationMessage = '';

  switch (action) {
    case 'activate':
      updateQuery = 'UPDATE users SET is_active = TRUE, is_banned = FALSE, ban_reason = NULL WHERE id = ?';
      notificationTitle = 'Account Activated';
      notificationMessage = 'Your account has been activated. You can now use all features.';
      break;
    case 'deactivate':
      updateQuery = 'UPDATE users SET is_active = FALSE WHERE id = ?';
      notificationTitle = 'Account Deactivated';
      notificationMessage = 'Your account has been deactivated. Contact support for assistance.';
      break;
    case 'ban':
      if (!reason) {
        throw new AppError('Ban reason is required', 400, 'REASON_REQUIRED');
      }
      updateQuery = 'UPDATE users SET is_banned = TRUE, is_active = FALSE, ban_reason = ? WHERE id = ?';
      notificationTitle = 'Account Banned';
      notificationMessage = `Your account has been banned. Reason: ${reason}`;
      params = [reason, id];
      break;
    default:
      throw new AppError('Invalid action', 400, 'INVALID_ACTION');
  }

  const params = action === 'ban' ? [reason, id] : [id];
  await db.query(updateQuery, params);

  // Create notification
  await db.query(
    `INSERT INTO notifications (user_id, type, title, message, data)
     VALUES (?, 'admin', ?, ?, ?)`,
    [id, notificationTitle, notificationMessage, JSON.stringify({ action, reason })]
  );

  res.json({ success: true, message: `User ${action}d successfully` });
});

// Delete user (soft delete - deactivate and anonymize)
export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await db.queryOne(`SELECT * FROM users WHERE id = ?`, [id]);
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  if (user.role === 'admin') {
    throw new AppError('Cannot delete admin user', 403, 'ADMIN_PROTECTED');
  }

  // Anonymize user data
  await db.query(
    `UPDATE users SET
      full_name = 'Deleted User',
      email = CONCAT('deleted_', id, '_', email),
      university_id = CONCAT('DELETED_', id),
      phone = NULL,
      profile_image = 'https://ui-avatars.com/api/?name=Deleted+User&background=888888&color=fff',
      is_active = FALSE,
      is_banned = TRUE,
      ban_reason = 'Account deleted by admin',
      password_hash = ''
     WHERE id = ?`,
    [id]
  );

  // Deactivate listings
  await db.query(`UPDATE listings SET status = 'expired' WHERE seller_id = ? AND status IN ('published', 'pending')`, [id]);

  res.json({ success: true, message: 'User deleted and data anonymized' });
});

// ============================================
// LISTING MANAGEMENT
// ============================================

// Get all listings for admin
export const getAdminListings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, category, search } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = 'WHERE 1=1';
  const params = [];

  if (status) {
    whereClause += ' AND l.status = ?';
    params.push(status);
  }

  if (category) {
    whereClause += ' AND c.slug = ?';
    params.push(category);
  }

  if (search) {
    whereClause += ' AND (l.title LIKE ? OR l.description LIKE ? OR u.full_name LIKE ?)';
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const listings = await db.query(
    `SELECT l.*, c.name as category_name, c.slug as category_slug,
      u.full_name as seller_name, u.university_id as seller_university_id,
      u.email as seller_email, u.is_verified as seller_verified,
      (SELECT image_url FROM listing_images WHERE listing_id = l.id AND is_primary = TRUE LIMIT 1) as primary_image
     FROM listings l
     JOIN categories c ON l.category_id = c.id
     JOIN users u ON l.seller_id = u.id
     ${whereClause}
     ORDER BY l.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit), offset]
  );

  const countResult = await db.queryOne(
    `SELECT COUNT(*) as total FROM listings l ${whereClause}`,
    params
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

// Approve listing
export const approveListing = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const listing = await db.queryOne(`SELECT * FROM listings WHERE id = ?`, [id]);
  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (listing.status !== 'pending') {
    throw new AppError('Only pending listings can be approved', 400, 'INVALID_STATUS');
  }

  await db.query(
    `UPDATE listings SET status = 'published', published_at = NOW(), rejection_reason = NULL WHERE id = ?`,
    [id]
  );

  // Notify seller
  await db.query(
    `INSERT INTO notifications (user_id, type, title, message, data)
     VALUES (?, 'listing', 'Listing Approved', ?, ?)`,
    [listing.seller_id, `Your listing "${listing.title}" has been approved and is now live!`, JSON.stringify({ listingId: id })]
  );

  res.json({ success: true, message: 'Listing approved and published' });
});

// Reject listing
export const rejectListing = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  if (!reason) {
    throw new AppError('Rejection reason is required', 400, 'REASON_REQUIRED');
  }

  const listing = await db.queryOne(`SELECT * FROM listings WHERE id = ?`, [id]);
  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  if (listing.status !== 'pending') {
    throw new AppError('Only pending listings can be rejected', 400, 'INVALID_STATUS');
  }

  await db.query(
    `UPDATE listings SET status = 'rejected', rejection_reason = ? WHERE id = ?`,
    [reason, id]
  );

  // Notify seller
  await db.query(
    `INSERT INTO notifications (user_id, type, title, message, data)
     VALUES (?, 'listing', 'Listing Rejected', ?, ?)`,
    [listing.seller_id, `Your listing "${listing.title}" was rejected. Reason: ${reason}`, JSON.stringify({ listingId: id, reason })]
  );

  res.json({ success: true, message: 'Listing rejected' });
});

// Delete listing (admin)
export const adminDeleteListing = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const listing = await db.queryOne(`SELECT * FROM listings WHERE id = ?`, [id]);
  if (!listing) {
    throw new AppError('Listing not found', 404, 'LISTING_NOT_FOUND');
  }

  await db.query(`DELETE FROM listings WHERE id = ?`, [id]);

  // Notify seller if was published
  if (listing.status === 'published') {
    await db.query(
      `INSERT INTO notifications (user_id, type, title, message, data)
       VALUES (?, 'listing', 'Listing Removed', ?, ?)`,
      [listing.seller_id, `Your listing "${listing.title}" was removed by an administrator.`, JSON.stringify({ listingId: id })]
    );
  }

  res.json({ success: true, message: 'Listing deleted' });
});

// ============================================
// CATEGORY MANAGEMENT
// ============================================

// Get all categories
export const getAdminCategories = asyncHandler(async (req, res) => {
  const categories = await db.query(
    `SELECT c.*, COUNT(l.id) as listing_count
     FROM categories c
     LEFT JOIN listings l ON c.id = l.category_id AND l.status = 'published'
     GROUP BY c.id
     ORDER BY c.sort_order, c.name`
  );

  res.json({ success: true, data: { categories } });
});

// Create category
export const createCategory = asyncHandler(async (req, res) => {
  const { name, slug, icon, description, image, parent_id, sort_order } = req.body;

  if (!name || !slug || !icon) {
    throw new AppError('Name, slug, and icon are required', 400, 'MISSING_FIELDS');
  }

  const existing = await db.queryOne(`SELECT id FROM categories WHERE slug = ?`, [slug]);
  if (existing) {
    throw new AppError('Category slug already exists', 409, 'DUPLICATE_SLUG');
  }

  const categoryId = await db.queryInsert(
    `INSERT INTO categories (name, slug, icon, description, image, parent_id, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [name, slug, icon, description || null, image || null, parent_id || null, sort_order || 0]
  );

  const category = await db.queryOne(`SELECT * FROM categories WHERE id = ?`, [categoryId]);

  res.status(201).json({ success: true, message: 'Category created', data: { category } });
});

// Update category
export const updateCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, slug, icon, description, image, parent_id, sort_order, is_active } = req.body;

  const category = await db.queryOne(`SELECT * FROM categories WHERE id = ?`, [id]);
  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  if (slug && slug !== category.slug) {
    const existing = await db.queryOne(`SELECT id FROM categories WHERE slug = ? AND id != ?`, [slug, id]);
    if (existing) {
      throw new AppError('Category slug already exists', 409, 'DUPLICATE_SLUG');
    }
  }

  await db.query(
    `UPDATE categories SET
      name = ?, slug = ?, icon = ?, description = ?, image = ?, parent_id = ?, sort_order = ?, is_active = ?
     WHERE id = ?`,
    [name || category.name, slug || category.slug, icon || category.icon,
     description !== undefined ? description : category.description,
     image !== undefined ? image : category.image,
     parent_id !== undefined ? parent_id : category.parent_id,
     sort_order !== undefined ? sort_order : category.sort_order,
     is_active !== undefined ? is_active : category.is_active,
     id]
  );

  const updated = await db.queryOne(`SELECT * FROM categories WHERE id = ?`, [id]);
  res.json({ success: true, message: 'Category updated', data: { category: updated } });
});

// Delete category
export const deleteCategory = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const category = await db.queryOne(`SELECT * FROM categories WHERE id = ?`, [id]);
  if (!category) {
    throw new AppError('Category not found', 404, 'CATEGORY_NOT_FOUND');
  }

  const listingCount = await db.queryOne(
    `SELECT COUNT(*) as count FROM listings WHERE category_id = ?`,
    [id]
  );

  if (listingCount.count > 0) {
    throw new AppError('Cannot delete category with existing listings. Reassign listings first.', 400, 'CATEGORY_HAS_LISTINGS');
  }

  await db.query(`DELETE FROM categories WHERE id = ?`, [id]);
  res.json({ success: true, message: 'Category deleted' });
});

// ============================================
// REPORTS MANAGEMENT
// ============================================

// Get all reports
export const getReports = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, type } = req.query;
  const offset = (page - 1) * limit;

  let whereClause = 'WHERE 1=1';
  const params = [];

  if (status) {
    whereClause += ' AND r.status = ?';
    params.push(status);
  }

  if (type) {
    whereClause += ' AND r.reported_type = ?';
    params.push(type);
  }

  const reports = await db.query(
    `SELECT r.*, u.full_name as reporter_name, u.email as reporter_email
     FROM reports r
     JOIN users u ON r.reporter_id = u.id
     ${whereClause}
     ORDER BY r.created_at DESC
     LIMIT ? OFFSET ?`,
    [...params, parseInt(limit), offset]
  );

  const countResult = await db.queryOne(
    `SELECT COUNT(*) as total FROM reports r ${whereClause}`,
    params
  );

  res.json({
    success: true,
    data: {
      reports,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: countResult?.total || 0,
        totalPages: Math.ceil((countResult?.total || 0) / limit)
      }
    }
  });
});

// Resolve report
export const resolveReport = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { action, notes } = req.body; // action: dismiss, remove_content, ban_user, warn_user

  const report = await db.queryOne(`SELECT * FROM reports WHERE id = ?`, [id]);
  if (!report) {
    throw new AppError('Report not found', 404, 'REPORT_NOT_FOUND');
  }

  if (report.status !== 'pending') {
    throw new AppError('Report already resolved', 400, 'ALREADY_RESOLVED');
  }

  const adminId = req.user.userId;

  switch (action) {
    case 'dismiss':
      await db.query(
        `UPDATE reports SET status = 'dismissed', resolved_by = ?, resolved_at = NOW(), admin_notes = ? WHERE id = ?`,
        [adminId, notes || 'Dismissed by admin', id]
      );
      break;
    case 'remove_content':
      if (report.reported_type === 'listing') {
        await db.query(`UPDATE listings SET status = 'rejected', rejection_reason = ? WHERE id = ?`,
          [notes || 'Removed due to report violation', report.reported_id]);
      }
      await db.query(
        `UPDATE reports SET status = 'resolved', resolved_by = ?, resolved_at = NOW(), admin_notes = ? WHERE id = ?`,
        [adminId, notes || 'Content removed', id]
      );
      break;
    case 'ban_user':
      await db.query(
        `UPDATE users SET is_banned = TRUE, is_active = FALSE, ban_reason = ? WHERE id = ?`,
        [notes || 'Banned due to report violation', report.reported_id]
      );
      await db.query(
        `UPDATE reports SET status = 'resolved', resolved_by = ?, resolved_at = NOW(), admin_notes = ? WHERE id = ?`,
        [adminId, notes || 'User banned', id]
      );
      break;
    case 'warn_user':
      await db.query(
        `INSERT INTO notifications (user_id, type, title, message, data)
         VALUES (?, 'admin', 'Warning from Administration', ?, ?)`,
        [report.reported_id, notes || 'You have received a warning for violating community guidelines.', JSON.stringify({ reportId: id })]
      );
      await db.query(
        `UPDATE reports SET status = 'resolved', resolved_by = ?, resolved_at = NOW(), admin_notes = ? WHERE id = ?`,
        [adminId, notes || 'User warned', id]
      );
      break;
    default:
      throw new AppError('Invalid action', 400, 'INVALID_ACTION');
  }

  // Notify reporter
  await db.query(
    `INSERT INTO notifications (user_id, type, title, message, data)
     VALUES (?, 'admin', 'Report Update', ?, ?)`,
    [report.reporter_id, `Your report has been ${action === 'dismiss' ? 'dismissed' : 'resolved'}.`, JSON.stringify({ reportId: id, action })]
  );

  res.json({ success: true, message: `Report ${action}ed` });
});

// ============================================
// ANALYTICS
// ============================================

// Get admin dashboard analytics
export const getAdminAnalytics = asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;

  let dateFilter = '';
  switch (period) {
    case '7d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 7 DAY)'; break;
    case '30d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 30 DAY)'; break;
    case '90d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 90 DAY)'; break;
    case '1y': dateFilter = 'DATE_SUB(NOW(), INTERVAL 1 YEAR)'; break;
    default: dateFilter = 'DATE_SUB(NOW(), INTERVAL 30 DAY)';
  }

  // User stats
  const userStats = await db.queryOne(
    `SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'student') as total_students,
      (SELECT COUNT(*) FROM users WHERE role = 'teacher') as total_teachers,
      (SELECT COUNT(*) FROM users WHERE is_active = TRUE) as active_users,
      (SELECT COUNT(*) FROM users WHERE is_banned = TRUE) as banned_users,
      (SELECT COUNT(*) FROM users WHERE created_at >= ${dateFilter}) as new_users`
  );

  // Listing stats
  const listingStats = await db.queryOne(
    `SELECT
      (SELECT COUNT(*) FROM listings) as total_listings,
      (SELECT COUNT(*) FROM listings WHERE status = 'published') as published_listings,
      (SELECT COUNT(*) FROM listings WHERE status = 'pending') as pending_listings,
      (SELECT COUNT(*) FROM listings WHERE status = 'sold') as sold_listings,
      (SELECT COUNT(*) FROM listings WHERE status = 'rejected') as rejected_listings,
      (SELECT COUNT(*) FROM listings WHERE created_at >= ${dateFilter}) as new_listings`
  );

  // Order stats
  const orderStats = await db.queryOne(
    `SELECT
      (SELECT COUNT(*) FROM orders) as total_orders,
      (SELECT COUNT(*) FROM orders WHERE created_at >= ${dateFilter}) as recent_orders,
      (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid') as total_revenue,
      (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE payment_status = 'paid' AND created_at >= ${dateFilter}) as recent_revenue,
      (SELECT COALESCE(SUM(platform_fee), 0) FROM orders WHERE payment_status = 'paid') as total_platform_fees`
  );

  // Growth data (daily for last 30 days)
  const userGrowth = await db.query(
    `SELECT DATE(created_at) as date, COUNT(*) as count
     FROM users
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
     GROUP BY DATE(created_at)
     ORDER BY date`
  );

  const listingGrowth = await db.query(
    `SELECT DATE(created_at) as date, COUNT(*) as count
     FROM listings
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
     GROUP BY DATE(created_at)
     ORDER BY date`
  );

  const orderGrowth = await db.query(
    `SELECT DATE(created_at) as date, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue
     FROM orders
     WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
     GROUP BY DATE(created_at)
     ORDER BY date`
  );

  // Top categories
  const topCategories = await db.query(
    `SELECT c.name, c.slug, COUNT(l.id) as listing_count
     FROM categories c
     LEFT JOIN listings l ON c.id = l.category_id AND l.status = 'published'
     GROUP BY c.id
     ORDER BY listing_count DESC
     LIMIT 10`
  );

  // Top departments
  const topDepartments = await db.query(
    `SELECT department, COUNT(*) as user_count
     FROM users
     WHERE is_active = TRUE
     GROUP BY department
     ORDER BY user_count DESC
     LIMIT 10`
  );

  // Revenue by payment method
  const revenueByPayment = await db.query(
    `SELECT payment_method, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue
     FROM orders
     WHERE payment_status = 'paid' AND created_at >= ${dateFilter}
     GROUP BY payment_method`
  );

  res.json({
    success: true,
    data: {
      userStats,
      listingStats,
      orderStats,
      userGrowth,
      listingGrowth,
      orderGrowth,
      topCategories,
      topDepartments,
      revenueByPayment
    }
  });
});

// Get user analytics
export const getUserAnalytics = asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;

  let dateFilter = '';
  switch (period) {
    case '7d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 7 DAY)'; break;
    case '30d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 30 DAY)'; break;
    case '90d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 90 DAY)'; break;
    default: dateFilter = 'DATE_SUB(NOW(), INTERVAL 30 DAY)';
  }

  const growth = await db.query(
    `SELECT DATE(created_at) as date, role, COUNT(*) as count
     FROM users
     WHERE created_at >= ${dateFilter}
     GROUP BY DATE(created_at), role
     ORDER BY date`
  );

  const byDepartment = await db.query(
    `SELECT department, role, COUNT(*) as count
     FROM users
     WHERE is_active = TRUE
     GROUP BY department, role
     ORDER BY count DESC`
  );

  const verificationRate = await db.queryOne(
    `SELECT
      (SELECT COUNT(*) FROM users WHERE is_verified = TRUE) as verified,
      (SELECT COUNT(*) FROM users WHERE is_verified = FALSE) as unverified`
  );

  res.json({ success: true, data: { growth, byDepartment, verificationRate } });
});

// Get listing analytics
export const getListingAnalytics = asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;

  let dateFilter = '';
  switch (period) {
    case '7d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 7 DAY)'; break;
    case '30d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 30 DAY)'; break;
    case '90d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 90 DAY)'; break;
    default: dateFilter = 'DATE_SUB(NOW(), INTERVAL 30 DAY)';
  }

  const byStatus = await db.query(
    `SELECT status, COUNT(*) as count
     FROM listings
     GROUP BY status`
  );

  const byCategory = await db.query(
    `SELECT c.name, c.slug, COUNT(l.id) as count
     FROM categories c
     LEFT JOIN listings l ON c.id = l.category_id
     GROUP BY c.id
     ORDER BY count DESC`
  );

  const byCondition = await db.query(
    `SELECT condition, COUNT(*) as count
     FROM listings
     GROUP BY condition`
  );

  const topViewed = await db.query(
    `SELECT l.id, l.title, l.views_count, l.favorites_count, l.price, c.name as category
     FROM listings l
     JOIN categories c ON l.category_id = c.id
     WHERE l.status = 'published'
     ORDER BY l.views_count DESC
     LIMIT 10`
  );

  const avgPriceByCategory = await db.query(
    `SELECT c.name, AVG(l.price) as avg_price, MIN(l.price) as min_price, MAX(l.price) as max_price
     FROM listings l
     JOIN categories c ON l.category_id = c.id
     WHERE l.status = 'published'
     GROUP BY c.id
     ORDER BY avg_price DESC`
  );

  res.json({ success: true, data: { byStatus, byCategory, byCondition, topViewed, avgPriceByCategory } });
});

// Get order analytics
export const getOrderAnalytics = asyncHandler(async (req, res) => {
  const { period = '30d' } = req.query;

  let dateFilter = '';
  switch (period) {
    case '7d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 7 DAY)'; break;
    case '30d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 30 DAY)'; break;
    case '90d': dateFilter = 'DATE_SUB(NOW(), INTERVAL 90 DAY)'; break;
    default: dateFilter = 'DATE_SUB(NOW(), INTERVAL 30 DAY)';
  }

  const byStatus = await db.query(
    `SELECT status, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue
     FROM orders
     GROUP BY status`
  );

  const byPaymentMethod = await db.query(
    `SELECT payment_method, COUNT(*) as count, COALESCE(SUM(total_amount), 0) as revenue
     FROM orders
     WHERE payment_status = 'paid'
     GROUP BY payment_method`
  );

  const dailyOrders = await db.query(
    `SELECT DATE(created_at) as date, COUNT(*) as orders, COALESCE(SUM(total_amount), 0) as revenue
     FROM orders
     WHERE created_at >= ${dateFilter}
     GROUP BY DATE(created_at)
     ORDER BY date`
  );

  const avgOrderValue = await db.queryOne(
    `SELECT
      AVG(total_amount) as avg_order_value,
      MIN(total_amount) as min_order,
      MAX(total_amount) as max_order
     FROM orders
     WHERE payment_status = 'paid'`
  );

  res.json({ success: true, data: { byStatus, byPaymentMethod, dailyOrders, avgOrderValue } });
});

// ============================================
// SETTINGS
// ============================================

// Get site settings
export const getSettings = asyncHandler(async (req, res) => {
  const settings = await db.query(`SELECT * FROM settings ORDER BY id`);
  const settingsObj = {};
  settings.forEach(s => {
    let value = s.value;
    if (s.type === 'number') value = parseFloat(value);
    else if (s.type === 'boolean') value = value === 'true';
    else if (s.type === 'json') value = JSON.parse(value);
    settingsObj[s.key] = value;
  });
  res.json({ success: true, data: { settings: settingsObj } });
});

// Update site settings
export const updateSettings = asyncHandler(async (req, res) => {
  const updates = req.body;

  for (const [key, value] of Object.entries(updates)) {
    const setting = await db.queryOne(`SELECT * FROM settings WHERE \`key\` = ?`, [key]);
    if (!setting) continue;

    let dbValue = value;
    if (typeof value === 'boolean') dbValue = value ? 'true' : 'false';
    else if (typeof value === 'object') dbValue = JSON.stringify(value);

    await db.query(`UPDATE settings SET \`value\` = ? WHERE \`key\` = ?`, [dbValue, key]);
  }

  const updatedSettings = await db.query(`SELECT * FROM settings ORDER BY id`);
  const settingsObj = {};
  updatedSettings.forEach(s => {
    let value = s.value;
    if (s.type === 'number') value = parseFloat(value);
    else if (s.type === 'boolean') value = value === 'true';
    else if (s.type === 'json') value = JSON.parse(value);
    settingsObj[s.key] = value;
  });

  res.json({ success: true, message: 'Settings updated', data: { settings: settingsObj } });
});

export default {
  getUsers,
  getUserDetail,
  updateUserStatus,
  deleteUser,
  getAdminListings,
  approveListing,
  rejectListing,
  adminDeleteListing,
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getReports,
  resolveReport,
  getAdminAnalytics,
  getUserAnalytics,
  getListingAnalytics,
  getOrderAnalytics,
  getSettings,
  updateSettings
};
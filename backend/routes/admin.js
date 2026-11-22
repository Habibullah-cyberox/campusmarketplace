import express from 'express';
import { authenticateToken, attachUser, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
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
} from '../controllers/adminController.js';

const router = express.Router();

router.use(authenticateToken);
router.use(attachUser);
router.use(authorizeRoles('admin'));

// User management
router.get('/users', asyncHandler(getUsers));
router.get('/users/:id', asyncHandler(getUserDetail));
router.put('/users/:id/status', asyncHandler(updateUserStatus));
router.delete('/users/:id', asyncHandler(deleteUser));

// Listing management
router.get('/listings', asyncHandler(getAdminListings));
router.put('/listings/:id/approve', asyncHandler(approveListing));
router.put('/listings/:id/reject', asyncHandler(rejectListing));
router.delete('/listings/:id', asyncHandler(adminDeleteListing));

// Category management
router.get('/categories', asyncHandler(getAdminCategories));
router.post('/categories', asyncHandler(createCategory));
router.put('/categories/:id', asyncHandler(updateCategory));
router.delete('/categories/:id', asyncHandler(deleteCategory));

// Reports
router.get('/reports', asyncHandler(getReports));
router.put('/reports/:id/resolve', asyncHandler(resolveReport));

// Analytics
router.get('/analytics', asyncHandler(getAdminAnalytics));
router.get('/analytics/users', asyncHandler(getUserAnalytics));
router.get('/analytics/listings', asyncHandler(getListingAnalytics));
router.get('/analytics/orders', asyncHandler(getOrderAnalytics));

// Settings
router.get('/settings', asyncHandler(getSettings));
router.put('/settings', asyncHandler(updateSettings));

export default router;
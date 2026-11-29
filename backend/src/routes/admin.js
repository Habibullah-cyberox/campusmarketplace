// Admin Routes for CampusMarket
import express from 'express';
import {
  getDashboardStats,
  getUsers,
  getUserById,
  updateUser,
  banUser,
  unbanUser,
  deleteUser,
  getPendingListings,
  approveListing,
  rejectListing,
  createCategory,
  updateCategory,
  deleteCategory,
  getReports,
  updateReportStatus,
  getSettings,
  updateSetting,
  getAuditLogs
} from '../controllers/adminController.js';
import { authenticateToken, attachUser, authorizeRoles } from '../middleware/auth.js';
import { idParamValidation, paginationValidation } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// All routes require admin role
router.use(authenticateToken);
router.use(attachUser);
router.use(authorizeRoles('ADMIN'));

// Dashboard
router.get('/stats', asyncHandler(getDashboardStats));

// User Management
router.get('/users', paginationValidation, asyncHandler(getUsers));
router.get('/users/:id', idParamValidation, asyncHandler(getUserById));
router.put('/users/:id', idParamValidation, asyncHandler(updateUser));
router.post('/users/:id/ban', idParamValidation, asyncHandler(banUser));
router.post('/users/:id/unban', idParamValidation, asyncHandler(unbanUser));
router.delete('/users/:id', idParamValidation, asyncHandler(deleteUser));

// Listing Moderation
router.get('/listings/pending', paginationValidation, asyncHandler(getPendingListings));
router.post('/listings/:id/approve', idParamValidation, asyncHandler(approveListing));
router.post('/listings/:id/reject', idParamValidation, asyncHandler(rejectListing));

// Category Management
router.post('/categories', asyncHandler(createCategory));
router.put('/categories/:id', idParamValidation, asyncHandler(updateCategory));
router.delete('/categories/:id', idParamValidation, asyncHandler(deleteCategory));

// Report Management
router.get('/reports', paginationValidation, asyncHandler(getReports));
router.put('/reports/:id', idParamValidation, asyncHandler(updateReportStatus));

// Settings
router.get('/settings', asyncHandler(getSettings));
router.put('/settings/:key', asyncHandler(updateSetting));

// Audit Logs
router.get('/audit-logs', paginationValidation, asyncHandler(getAuditLogs));

export default router;
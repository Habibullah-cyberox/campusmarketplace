// Dashboard Routes for CampusMarket
import express from 'express';
import {
  getBuyerDashboard,
  getSellerDashboard,
  getSellerAnalytics,
  getSellerEarnings
} from '../controllers/dashboardController.js';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(attachUser);

router.get('/buyer', asyncHandler(getBuyerDashboard));
router.get('/seller', asyncHandler(getSellerDashboard));
router.get('/seller/analytics', asyncHandler(getSellerAnalytics));
router.get('/seller/earnings', asyncHandler(getSellerEarnings));

export default router;
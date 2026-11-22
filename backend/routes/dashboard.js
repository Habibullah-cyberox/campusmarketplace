import express from 'express';
import { authenticateToken, attachUser, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

router.use(authenticateToken);
router.use(attachUser);

// Buyer Dashboard
router.get('/buyer/overview', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Buyer dashboard overview - Phase 6', data: {} });
}));

router.get('/buyer/orders', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Buyer orders - Phase 6', data: [] });
}));

router.get('/buyer/cart', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Buyer cart - Phase 6', data: [] });
}));

router.get('/buyer/favorites', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Buyer favorites - Phase 6', data: [] });
}));

router.get('/buyer/messages', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Buyer messages - Phase 8', data: [] });
}));

router.get('/buyer/notifications', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Buyer notifications - Phase 8', data: [] });
}));

// Seller Dashboard
router.get('/seller/overview', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Seller dashboard overview - Phase 7', data: {} });
}));

router.get('/seller/listings', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Seller listings - Phase 7', data: [] });
}));

router.get('/seller/orders', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Seller orders received - Phase 7', data: [] });
}));

router.get('/seller/earnings', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Seller earnings analytics - Phase 7', data: {} });
}));

router.get('/seller/reviews', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Seller reviews - Phase 7', data: [] });
}));

router.get('/seller/analytics', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Seller analytics charts - Phase 7', data: {} });
}));

export default router;
import express from 'express';
import { authenticateToken, attachUser, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { paginationValidation, idParamValidation } from '../middleware/validation.js';

const router = express.Router();

// Public routes
router.get('/', paginationValidation, asyncHandler(async (req, res) => {
  // Will implement in Phase 4
  res.json({ success: true, message: 'Listings endpoint - Phase 4', data: [] });
}));

router.get('/featured', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Featured listings - Phase 4', data: [] });
}));

router.get('/:id', idParamValidation, asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Listing detail - Phase 5', data: null });
}));

router.get('/slug/:slug', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Listing by slug - Phase 5', data: null });
}));

// Protected routes
router.use(authenticateToken);
router.use(attachUser);

router.post('/', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Create listing - Phase 7', data: null });
}));

router.put('/:id', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Update listing - Phase 7', data: null });
}));

router.delete('/:id', authorizeRoles('student', 'teacher', 'admin'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Delete listing - Phase 7' });
}));

router.post('/:id/images', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Upload images - Phase 7' });
}));

router.delete('/:id/images/:imageId', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Delete image - Phase 7' });
}));

router.put('/:id/status', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Update listing status - Phase 7' });
}));

export default router;
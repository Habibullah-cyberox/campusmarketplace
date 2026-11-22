import express from 'express';
import { authenticateToken, attachUser, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Public routes
router.get('/', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Categories endpoint - Phase 3', data: [] });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Category detail - Phase 3', data: null });
}));

// Admin only
router.use(authenticateToken);
router.use(attachUser);
router.use(authorizeRoles('admin'));

router.post('/', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Create category - Admin' });
}));

router.put('/:id', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Update category - Admin' });
}));

router.delete('/:id', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Delete category - Admin' });
}));

export default router;
import express from 'express';
import { authenticateToken, attachUser, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

router.use(authenticateToken);
router.use(attachUser);

router.get('/', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Orders - Phase 6', data: [] });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Order detail - Phase 6', data: null });
}));

router.post('/', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Create order - Phase 6' });
}));

router.put('/:id/status', authorizeRoles('student', 'teacher', 'admin'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Update order status - Phase 7' });
}));

router.post('/:id/cancel', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Cancel order - Phase 6' });
}));

export default router;
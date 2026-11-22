import express from 'express';
import { authenticateToken, attachUser, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

router.get('/listing/:listingId', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Listing reviews - Phase 5', data: [] });
}));

router.get('/user/:userId', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'User reviews - Phase 6', data: [] });
}));

router.use(authenticateToken);
router.use(attachUser);

router.post('/', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Create review - Phase 6' });
}));

router.put('/:id/reply', authorizeRoles('student', 'teacher'), asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Reply to review - Phase 7' });
}));

export default router;
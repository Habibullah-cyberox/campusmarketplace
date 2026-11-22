import express from 'express';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

router.use(authenticateToken);
router.use(attachUser);

router.get('/', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Cart - Phase 6', data: [] });
}));

router.post('/', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Add to cart - Phase 6' });
}));

router.put('/:listingId', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Update cart quantity - Phase 6' });
}));

router.delete('/:listingId', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Remove from cart - Phase 6' });
}));

router.delete('/', asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Clear cart - Phase 6' });
}));

export default router;
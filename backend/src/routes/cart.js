// Cart Routes for CampusMarket
import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
} from '../controllers/cartController.js';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { idParamValidation } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(attachUser);

router.get('/', asyncHandler(getCart));
router.post('/', asyncHandler(addToCart));
router.put('/:id', idParamValidation, asyncHandler(updateCartItem));
router.delete('/:id', idParamValidation, asyncHandler(removeFromCart));
router.delete('/', asyncHandler(clearCart));

export default router;
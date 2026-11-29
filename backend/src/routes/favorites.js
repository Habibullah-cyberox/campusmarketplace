// Favorites Routes for CampusMarket
import express from 'express';
import {
  getFavorites,
  addToFavorites,
  removeFromFavorites,
  checkFavorite
} from '../controllers/favoriteController.js';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { idParamValidation } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(attachUser);

router.get('/', asyncHandler(getFavorites));
router.post('/', asyncHandler(addToFavorites));
router.get('/:listingId/check', asyncHandler(checkFavorite));
router.delete('/:listingId', idParamValidation, asyncHandler(removeFromFavorites));

export default router;
import express from 'express';
import { authenticateToken, attachUser, optionalAuth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  getSearchSuggestions,
  searchListings,
  getRecentlyViewed,
  trackListingView,
  getPopularSearches
} from '../controllers/searchController.js';

const router = express.Router();

// Public routes
router.get('/suggestions', asyncHandler(getSearchSuggestions));
router.get('/popular', asyncHandler(getPopularSearches));
router.get('/listings', asyncHandler(searchListings));

// Protected routes
router.use(authenticateToken);
router.use(attachUser);

router.get('/recently-viewed', asyncHandler(getRecentlyViewed));
router.post('/listings/:listingId/view', asyncHandler(trackListingView));

export default router;
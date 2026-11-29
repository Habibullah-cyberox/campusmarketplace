// Search Routes for CampusMarket
import express from 'express';
import {
  searchListings,
  getSuggestions,
  getPopularSearches,
  getDepartments
} from '../controllers/searchController.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Public routes
router.get('/', asyncHandler(searchListings));
router.get('/suggestions', asyncHandler(getSuggestions));
router.get('/popular', asyncHandler(getPopularSearches));
router.get('/departments', asyncHandler(getDepartments));

export default router;
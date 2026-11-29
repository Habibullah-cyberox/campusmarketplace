// Listings Routes for CampusMarket
import express from 'express';
import {
  createListing,
  getListings,
  getListingById,
  updateListing,
  deleteListing,
  markAsSold,
  toggleFeatured,
  getMyListings
} from '../controllers/listingController.js';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { listingValidation, idParamValidation, paginationValidation } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Public routes
router.get('/', paginationValidation, asyncHandler(getListings));
router.get('/:id', idParamValidation, asyncHandler(getListingById));

// Protected routes
router.use(authenticateToken);
router.use(attachUser);

router.post('/', listingValidation, asyncHandler(createListing));
router.get('/my/listings', asyncHandler(getMyListings));
router.put('/:id', idParamValidation, listingValidation, asyncHandler(updateListing));
router.delete('/:id', idParamValidation, asyncHandler(deleteListing));
router.post('/:id/mark-sold', idParamValidation, asyncHandler(markAsSold));
router.post('/:id/toggle-featured', idParamValidation, asyncHandler(toggleFeatured));

export default router;
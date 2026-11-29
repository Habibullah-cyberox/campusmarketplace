// Reviews Routes for CampusMarket
import express from 'express';
import {
  createReview,
  getListingReviews,
  getSellerReviews,
  replyToReview,
  updateReview,
  deleteReview
} from '../controllers/reviewController.js';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { idParamValidation, paginationValidation } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Public route
router.get('/listing/:id', idParamValidation, paginationValidation, asyncHandler(getListingReviews));

// Protected routes
router.use(authenticateToken);
router.use(attachUser);

router.post('/', asyncHandler(createReview));
router.get('/seller', paginationValidation, asyncHandler(getSellerReviews));
router.put('/:id/reply', idParamValidation, asyncHandler(replyToReview));
router.put('/:id', idParamValidation, asyncHandler(updateReview));
router.delete('/:id', idParamValidation, asyncHandler(deleteReview));

export default router;
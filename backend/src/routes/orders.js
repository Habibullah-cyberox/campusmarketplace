// Orders Routes for CampusMarket
import express from 'express';
import {
  createOrder,
  getMyOrders,
  getSellerOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder
} from '../controllers/orderController.js';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import { idParamValidation, paginationValidation } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);
router.use(attachUser);

router.post('/', asyncHandler(createOrder));
router.get('/my', paginationValidation, asyncHandler(getMyOrders));
router.get('/seller', paginationValidation, asyncHandler(getSellerOrders));
router.get('/:id', idParamValidation, asyncHandler(getOrderById));
router.put('/:id/status', idParamValidation, asyncHandler(updateOrderStatus));
router.post('/:id/cancel', idParamValidation, asyncHandler(cancelOrder));

export default router;
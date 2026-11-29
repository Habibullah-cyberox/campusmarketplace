// Categories Routes for CampusMarket
import express from 'express';
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryTree
} from '../controllers/categoryController.js';
import { authenticateToken, attachUser, authorizeRoles } from '../middleware/auth.js';
import { idParamValidation } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Public routes
router.get('/', asyncHandler(getCategories));
router.get('/tree', asyncHandler(getCategoryTree));
router.get('/:id', idParamValidation, asyncHandler(getCategoryById));

// Admin routes
router.use(authenticateToken);
router.use(attachUser);
router.use(authorizeRoles('ADMIN'));

router.post('/', asyncHandler(createCategory));
router.put('/:id', idParamValidation, asyncHandler(updateCategory));
router.delete('/:id', idParamValidation, asyncHandler(deleteCategory));

export default router;
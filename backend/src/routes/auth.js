// Auth Routes for CampusMarket
import express from 'express';
import {
  register,
  login,
  logout,
  refreshToken,
  verifyEmail,
  resendOTP,
  forgotPassword,
  resetPassword,
  changePassword,
  getMe,
  updateProfile
} from '../controllers/authController.js';
import { authenticateToken, attachUser } from '../middleware/auth.js';
import {
  registerValidation,
  loginValidation,
  otpValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
  updateProfileValidation
} from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Public routes
router.post('/register', registerValidation, asyncHandler(register));
router.post('/login', loginValidation, asyncHandler(login));
router.post('/refresh', asyncHandler(refreshToken));
router.post('/verify-email', otpValidation, asyncHandler(verifyEmail));
router.post('/resend-otp', asyncHandler(resendOTP));
router.post('/forgot-password', forgotPasswordValidation, asyncHandler(forgotPassword));
router.post('/reset-password', resetPasswordValidation, asyncHandler(resetPassword));

// Protected routes
router.use(authenticateToken);
router.use(attachUser);

router.post('/logout', asyncHandler(logout));
router.get('/me', asyncHandler(getMe));
router.put('/profile', updateProfileValidation, asyncHandler(updateProfile));
router.put('/change-password', changePasswordValidation, asyncHandler(changePassword));

export default router;
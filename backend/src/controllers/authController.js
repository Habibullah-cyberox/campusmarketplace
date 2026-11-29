// Auth Controller for CampusMarket (Prisma-based)
// Fixed: otpCode -> oTPCode, BigInt serialization, forgotPassword findUnique

import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS) || 12;
const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;
const OTP_MAX_ATTEMPTS = parseInt(process.env.OTP_MAX_ATTEMPTS) || 3;
const EMAIL_VERIFICATION_REQUIRED = process.env.EMAIL_VERIFICATION_REQUIRED !== 'false';

// Email service
import { sendEmail, generateOTP, getOTPExpiry, getEmailTemplates } from '../services/emailService.js';

// Serialize a Prisma user object so BigInt ids are safe to JSON.stringify
function serializeUser(user) {
  return { ...user, id: user.id.toString() };
}

async function storeOTP(email, code, type) {
  const existing = await prisma.oTPCode.findFirst({ where: { email, type } });

  if (existing) {
    await prisma.oTPCode.update({
      where: { id: existing.id },
      data: { code, expiresAt: getOTPExpiry(), isUsed: false, attempts: 0 }
    });
  } else {
    await prisma.oTPCode.create({
      data: { email, code, type, expiresAt: getOTPExpiry() }
    });
  }
}

async function verifyOTP(email, code, type) {
  const otp = await prisma.oTPCode.findFirst({
    where: { email, type, isUsed: false, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: 'desc' }
  });

  if (!otp) {
    throw new AppError('Invalid or expired OTP', 400, 'INVALID_OTP');
  }

  if (otp.attempts >= OTP_MAX_ATTEMPTS) {
    throw new AppError('Too many attempts. Request a new OTP', 429, 'OTP_MAX_ATTEMPTS');
  }

  if (otp.code !== code) {
    await prisma.oTPCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    throw new AppError('Invalid OTP', 400, 'INVALID_OTP');
  }

  await prisma.oTPCode.update({ where: { id: otp.id }, data: { isUsed: true } });
  return true;
}

function validateUniversityEmail(email) {
  const domain = process.env.UNIVERSITY_EMAIL_DOMAIN || '@uttarauniversity.edu.bd';
  return email.endsWith(domain);
}

function validateUniversityId(role, universityId) {
  if (role === 'student' || role === 'teacher') {
    return /^\d{10,}$/.test(universityId);
  } else if (role === 'admin') {
    return /^ADMIN\d{3}$/.test(universityId);
  }
  return false;
}

function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id.toString(), role: user.role, email: user.email, marketplaceRole: user.marketplaceRole },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { id: user.id.toString(), type: 'refresh' },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
}

async function storeRefreshToken(userId, refreshToken) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await prisma.session.create({
    data: { userId: BigInt(userId), refreshToken, expiresAt }
  });
}

async function revokeRefreshToken(refreshToken) {
  await prisma.session.deleteMany({ where: { refreshToken } });
}

async function revokeAllUserTokens(userId) {
  await prisma.session.deleteMany({ where: { userId: BigInt(userId) } });
}

async function verifyRefreshToken(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const session = await prisma.session.findFirst({
      where: { refreshToken, expiresAt: { gt: new Date() } }
    });
    if (!session) return null;
    return decoded;
  } catch (error) {
    return null;
  }
}

// ============================================
// REGISTER
// ============================================
export const register = asyncHandler(async (req, res) => {
  const { full_name, role, university_id, email, phone, department, password, marketplace_role } = req.body;

  // Validate university email domain
  if (!validateUniversityEmail(email)) {
    throw new AppError(`Email must be a ${process.env.UNIVERSITY_EMAIL_DOMAIN} address`, 400, 'INVALID_EMAIL_DOMAIN');
  }

  // Validate university ID format
  if (!validateUniversityId(role, university_id)) {
    throw new AppError('Invalid university ID format for selected role', 400, 'INVALID_UNIVERSITY_ID');
  }

  // Check if email or university_id already exists
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { universityId: university_id }] }
  });

  if (existing) {
    throw new AppError('Email or University ID already registered', 409, 'DUPLICATE_ENTRY');
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  // Create user
  const user = await prisma.user.create({
    data: {
      role: role.toUpperCase(),
      fullName: full_name,
      universityId: university_id,
      email,
      phone: phone || null,
      department,
      passwordHash,
      isVerified: !EMAIL_VERIFICATION_REQUIRED,
      marketplaceRole: marketplace_role?.toUpperCase() || 'BUYER'
    },
    select: {
      id: true, role: true, fullName: true, universityId: true,
      email: true, phone: true, department: true, profileImage: true,
      isVerified: true, createdAt: true
    }
  });

  // Generate OTP for email verification
  if (EMAIL_VERIFICATION_REQUIRED) {
    const otp = generateOTP();
    await storeOTP(email, otp, 'EMAIL_VERIFICATION');

    const template = getEmailTemplates().emailVerification(otp, full_name);
    await sendEmail(email, template.subject, template.html, template.text);
  }

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  await storeRefreshToken(user.id, refreshToken);

  res.status(201).json({
    success: true,
    message: EMAIL_VERIFICATION_REQUIRED
      ? 'Registration successful! Please check your email for verification code.'
      : 'Registration successful!',
    data: { user: serializeUser(user), accessToken, refreshToken, requiresVerification: EMAIL_VERIFICATION_REQUIRED }
  });
});

// ============================================
// LOGIN
// ============================================
export const login = asyncHandler(async (req, res) => {
  const { identifier, password, remember_me } = req.body;

  // Find user by email or university_id
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: identifier }, { universityId: identifier }],
      isActive: true,
      isBanned: false
    }
  });

  if (!user) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  // Verify password
  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  // Check if email verified
  if (EMAIL_VERIFICATION_REQUIRED && !user.isVerified) {
    throw new AppError('Please verify your email first', 403, 'EMAIL_NOT_VERIFIED');
  }

  // Update last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() }
  });

  // Generate tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  await storeRefreshToken(user.id, refreshToken);

  // Remove password from response
  const { passwordHash, ...userWithoutPassword } = user;

  res.json({
    success: true,
    message: 'Login successful',
    data: { user: serializeUser(userWithoutPassword), accessToken, refreshToken }
  });
});

// ============================================
// LOGOUT
// ============================================
export const logout = asyncHandler(async (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      if (decoded.type === 'refresh') {
        await revokeRefreshToken(token);
      }
    } catch (e) {
      // Ignore invalid refresh token on logout
    }
  }

  res.json({ success: true, message: 'Logged out successfully' });
});

// ============================================
// REFRESH TOKEN
// ============================================
export const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError('Refresh token required', 400, 'REFRESH_TOKEN_REQUIRED');
  }

  const decoded = await verifyRefreshToken(refreshToken);
  if (!decoded) {
    throw new AppError('Invalid or expired refresh token', 401, 'INVALID_REFRESH_TOKEN');
  }

  const user = await prisma.user.findUnique({
    where: { id: decoded.id }
  });

  if (!user || !user.isActive || user.isBanned) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Revoke old refresh token
  await revokeRefreshToken(refreshToken);

  // Generate new tokens
  const newAccessToken = generateAccessToken(user);
  const newRefreshToken = generateRefreshToken(user);
  await storeRefreshToken(user.id, newRefreshToken);

  res.json({
    success: true,
    data: { accessToken: newAccessToken, refreshToken: newRefreshToken }
  });
});

// ============================================
// VERIFY EMAIL
// ============================================
export const verifyEmail = asyncHandler(async (req, res) => {
  const { email, code } = req.body;

  await verifyOTP(email, code, 'EMAIL_VERIFICATION');

  // Update user as verified
  await prisma.user.update({
    where: { email },
    data: { isVerified: true, emailVerifiedAt: new Date() }
  });

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true, fullName: true, universityId: true, email: true, phone: true, department: true, profileImage: true, isVerified: true }
  });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  await storeRefreshToken(user.id, refreshToken);

  res.json({
    success: true,
    message: 'Email verified successfully!',
    data: { user: serializeUser(user), accessToken, refreshToken }
  });
});

// ============================================
// RESEND OTP
// ============================================
export const resendOTP = asyncHandler(async (req, res) => {
  const { email, type } = req.body;

  if (!['EMAIL_VERIFICATION', 'PASSWORD_RESET'].includes(type)) {
    throw new AppError('Invalid OTP type', 400, 'INVALID_OTP_TYPE');
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.json({ success: true, message: 'If the email exists, OTP has been sent' });
  }

  const otp = generateOTP();
  await storeOTP(email, otp, type);

  const template = type === 'EMAIL_VERIFICATION'
    ? getEmailTemplates().emailVerification(otp, user.fullName)
    : getEmailTemplates().passwordReset(otp, user.fullName);

  await sendEmail(email, template.subject, template.html, template.text);

  res.json({ success: true, message: 'OTP sent successfully' });
});

// ============================================
// FORGOT PASSWORD
// ============================================
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await prisma.user.findUnique({ where: { email, isActive: true } });
  if (!user) {
    return res.json({ success: true, message: 'If the email exists, reset OTP has been sent' });
  }

  const otp = generateOTP();
  await storeOTP(email, otp, 'PASSWORD_RESET');

  const template = getEmailTemplates().passwordReset(otp, user.fullName);
  await sendEmail(email, template.subject, template.html, template.text);

  res.json({ success: true, message: 'If the email exists, reset OTP has been sent' });
});

// ============================================
// RESET PASSWORD
// ============================================
export const resetPassword = asyncHandler(async (req, res) => {
  const { email, code, password } = req.body;

  await verifyOTP(email, code, 'PASSWORD_RESET');

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  await prisma.user.update({
    where: { email },
    data: { passwordHash }
  });

  // Revoke all sessions for security
  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    await revokeAllUserTokens(user.id);
  }

  res.json({ success: true, message: 'Password reset successful. Please login with new password.' });
});

// ============================================
// CHANGE PASSWORD
// ============================================
export const changePassword = asyncHandler(async (req, res) => {
  const { current_password, new_password } = req.body;
  const userId = req.currentUser.id;

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  const isValid = await bcrypt.compare(current_password, user.passwordHash);
  if (!isValid) {
    throw new AppError('Current password is incorrect', 400, 'INVALID_CURRENT_PASSWORD');
  }

  const passwordHash = await bcrypt.hash(new_password, BCRYPT_ROUNDS);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash }
  });

  // Revoke all sessions
  await revokeAllUserTokens(userId);

  res.json({ success: true, message: 'Password changed successfully. Please login again.' });
});

// ============================================
// GET ME
// ============================================
export const getMe = asyncHandler(async (req, res) => {
  const user = req.currentUser;
  if (!user) {
    throw new AppError('User not found', 404, 'USER_NOT_FOUND');
  }

  // Get stats
  const [activeListings, soldListings, totalOrders, favoritesCount] = await Promise.all([
    prisma.listing.count({ where: { sellerId: user.id, status: 'PUBLISHED' } }),
    prisma.listing.count({ where: { sellerId: user.id, status: 'SOLD' } }),
    prisma.order.count({ where: { buyerId: user.id } }),
    prisma.favorite.count({ where: { userId: user.id } })
  ]);

  const { passwordHash, ...userWithoutPassword } = user;

  res.json({
    success: true,
    data: { user: serializeUser(userWithoutPassword), stats: { activeListings, soldListings, totalOrders, favoritesCount } }
  });
});

// ============================================
// UPDATE PROFILE
// ============================================
export const updateProfile = asyncHandler(async (req, res) => {
  const userId = req.currentUser.id;
  const { full_name, phone, department } = req.body;

  const updates = {};
  if (full_name) updates.fullName = full_name;
  if (phone) updates.phone = phone;
  if (department) updates.department = department;

  if (Object.keys(updates).length === 0) {
    throw new AppError('No fields to update', 400, 'NO_FIELDS');
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: updates,
    select: {
      id: true, role: true, fullName: true, universityId: true,
      email: true, phone: true, department: true, profileImage: true,
      isVerified: true, createdAt: true
    }
  });

  res.json({ success: true, message: 'Profile updated', data: { user: serializeUser(user) } });
});

// ============================================
// HELPER FUNCTIONS
// ============================================
async function verifyRefreshToken(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const session = await prisma.session.findFirst({
      where: { refreshToken, expiresAt: { gt: new Date() } }
    });
    if (!session) return null;
    return decoded;
  } catch (error) {
    return null;
  }
}
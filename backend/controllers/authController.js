import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import * as db from '../config/db.js';
import { generateAccessToken, generateRefreshToken, storeRefreshToken, revokeRefreshToken, verifyRefreshToken, validateUniversityEmail, validateUniversityId } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import nodemailer from 'nodemailer';

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS) || 12;
const OTP_EXPIRY_MINUTES = parseInt(process.env.OTP_EXPIRY_MINUTES) || 10;
const OTP_MAX_ATTEMPTS = parseInt(process.env.OTP_MAX_ATTEMPTS) || 3;
const EMAIL_VERIFICATION_REQUIRED = process.env.EMAIL_VERIFICATION_REQUIRED !== 'false';

// Email transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

async function sendEmail(to, subject, html, text) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log('📧 Email would be sent to:', to);
    console.log('Subject:', subject);
    console.log('HTML:', html);
    return { messageId: 'dev-mode' };
  }

  const transporter = createTransporter();
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'noreply@uttarauniversity.edu.bd',
    to,
    subject,
    text,
    html
  });
  return info;
}

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function getOTPExpiry() {
  return new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
}

async function storeOTP(email, code, type) {
  await db.query(
    `INSERT INTO otp_codes (email, code, type, expires_at) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE code = VALUES(code), expires_at = VALUES(expires_at), is_used = FALSE, attempts = 0`,
    [email, code, type, getOTPExpiry()]
  );
}

async function verifyOTP(email, code, type) {
  const otp = await db.queryOne(
    `SELECT * FROM otp_codes WHERE email = ? AND type = ? AND is_used = FALSE AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1`,
    [email, type]
  );

  if (!otp) {
    throw new AppError('Invalid or expired OTP', 400, 'INVALID_OTP');
  }

  if (otp.attempts >= OTP_MAX_ATTEMPTS) {
    throw new AppError('Too many attempts. Request a new OTP', 429, 'OTP_MAX_ATTEMPTS');
  }

  if (otp.code !== code) {
    await db.query(`UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?`, [otp.id]);
    throw new AppError('Invalid OTP', 400, 'INVALID_OTP');
  }

  await db.query(`UPDATE otp_codes SET is_used = TRUE WHERE id = ?`, [otp.id]);
  return true;
}

export const register = async (req, res, next) => {
  try {
    const { full_name, role, university_id, email, phone, department, password } = req.body;

    // Validate university email domain
    if (!validateUniversityEmail(email)) {
      throw new AppError(`Email must be a ${process.env.UNIVERSITY_EMAIL_DOMAIN} address`, 400, 'INVALID_EMAIL_DOMAIN');
    }

    // Validate university ID format
    if (!validateUniversityId(role, university_id)) {
      throw new AppError('Invalid university ID format for selected role', 400, 'INVALID_UNIVERSITY_ID');
    }

    // Check if email or university_id already exists
    const existing = await db.queryOne(
      `SELECT id FROM users WHERE email = ? OR university_id = ?`,
      [email, university_id]
    );

    if (existing) {
      throw new AppError('Email or University ID already registered', 409, 'DUPLICATE_ENTRY');
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    // Create user
    const userId = await db.queryInsert(
      `INSERT INTO users (role, full_name, university_id, email, phone, department, password_hash, is_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [role, full_name, university_id, email, phone || null, department, password_hash, !EMAIL_VERIFICATION_REQUIRED]
    );

    // Generate OTP for email verification
    if (EMAIL_VERIFICATION_REQUIRED) {
      const otp = generateOTP();
      await storeOTP(email, otp, 'email_verification');

      await sendEmail(email, 'Verify Your Email - Uttara University Marketplace',
        `<h2>Welcome to Uttara University Campus Marketplace!</h2>
         <p>Your verification code: <strong style="font-size: 24px; color: #8b3dff;">${otp}</strong></p>
         <p>This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
         <p>If you didn't create this account, please ignore this email.</p>`,
        `Welcome! Your verification code: ${otp}. Expires in ${OTP_EXPIRY_MINUTES} minutes.`
      );
    }

    // Get created user (without password)
    const user = await db.queryOne(
      `SELECT id, role, full_name, university_id, email, phone, department, profile_image, is_verified, created_at
       FROM users WHERE id = ?`,
      [userId]
    );

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    await storeRefreshToken(user.id, refreshToken);

    res.status(201).json({
      success: true,
      message: EMAIL_VERIFICATION_REQUIRED
        ? 'Registration successful! Please check your email for verification code.'
        : 'Registration successful!',
      data: {
        user,
        accessToken,
        refreshToken,
        requiresVerification: EMAIL_VERIFICATION_REQUIRED
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { identifier, password, remember_me } = req.body;

    // Find user by email or university_id
    const user = await db.queryOne(
      `SELECT * FROM users WHERE (email = ? OR university_id = ?) AND is_active = TRUE AND is_banned = FALSE`,
      [identifier, identifier]
    );

    if (!user) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    // Check if email verified
    if (EMAIL_VERIFICATION_REQUIRED && !user.is_verified) {
      throw new AppError('Please verify your email first', 403, 'EMAIL_NOT_VERIFIED');
    }

    // Update last login
    await db.query(`UPDATE users SET last_login_at = NOW() WHERE id = ?`, [user.id]);

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    await storeRefreshToken(user.id, refreshToken);

    // Remove password from response
    const { password_hash, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: userWithoutPassword,
        accessToken,
        refreshToken
      }
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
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
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError('Refresh token required', 400, 'REFRESH_TOKEN_REQUIRED');
    }

    const decoded = await verifyRefreshToken(refreshToken);
    if (!decoded) {
      throw new AppError('Invalid or expired refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }

    const user = await db.queryOne(
      `SELECT id, role, email FROM users WHERE id = ? AND is_active = TRUE AND is_banned = FALSE`,
      [decoded.id]
    );

    if (!user) {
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
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken
      }
    });
  } catch (error) {
    next(error);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const { email, code } = req.body;

    await verifyOTP(email, code, 'email_verification');

    // Update user as verified
    await db.query(`UPDATE users SET is_verified = TRUE, email_verified_at = NOW() WHERE email = ?`, [email]);

    const user = await db.queryOne(
      `SELECT id, role, full_name, university_id, email, phone, department, profile_image, is_verified
       FROM users WHERE email = ?`,
      [email]
    );

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);
    await storeRefreshToken(user.id, refreshToken);

    res.json({
      success: true,
      message: 'Email verified successfully!',
      data: { user, accessToken, refreshToken }
    });
  } catch (error) {
    next(error);
  }
};

export const resendOTP = async (req, res, next) => {
  try {
    const { email, type } = req.body;

    if (!['email_verification', 'password_reset'].includes(type)) {
      throw new AppError('Invalid OTP type', 400, 'INVALID_OTP_TYPE');
    }

    const user = await db.queryOne(`SELECT * FROM users WHERE email = ?`, [email]);
    if (!user) {
      // Don't reveal if email exists
      return res.json({ success: true, message: 'If the email exists, OTP has been sent' });
    }

    const otp = generateOTP();
    await storeOTP(email, otp, type);

    const subject = type === 'email_verification'
      ? 'Verify Your Email - Uttara University Marketplace'
      : 'Password Reset OTP - Uttara University Marketplace';

    const html = type === 'email_verification'
      ? `<h2>Verify Your Email</h2><p>Your code: <strong>${otp}</strong></p>`
      : `<h2>Password Reset</h2><p>Your code: <strong>${otp}</strong></p>`;

    await sendEmail(email, subject, html, `Your code: ${otp}`);

    res.json({ success: true, message: 'OTP sent successfully' });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const user = await db.queryOne(`SELECT * FROM users WHERE email = ? AND is_active = TRUE`, [email]);
    if (!user) {
      // Don't reveal if email exists
      return res.json({ success: true, message: 'If the email exists, reset OTP has been sent' });
    }

    const otp = generateOTP();
    await storeOTP(email, otp, 'password_reset');

    await sendEmail(email, 'Password Reset OTP - Uttara University Marketplace',
      `<h2>Password Reset Request</h2>
       <p>Your reset code: <strong style="font-size: 24px; color: #8b3dff;">${otp}</strong></p>
       <p>This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
       <p>If you didn't request this, please ignore this email.</p>`,
      `Password reset code: ${otp}. Expires in ${OTP_EXPIRY_MINUTES} minutes.`
    );

    res.json({ success: true, message: 'If the email exists, reset OTP has been sent' });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { email, code, password } = req.body;

    await verifyOTP(email, code, 'password_reset');

    const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    await db.query(`UPDATE users SET password_hash = ? WHERE email = ?`, [password_hash, email]);

    // Revoke all sessions for security
    const user = await db.queryOne(`SELECT id FROM users WHERE email = ?`, [email]);
    if (user) {
      await db.query(`DELETE FROM sessions WHERE user_id = ?`, [user.id]);
    }

    res.json({ success: true, message: 'Password reset successful. Please login with new password.' });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { current_password, new_password } = req.body;
    const userId = req.currentUser.id;

    const user = await db.queryOne(`SELECT password_hash FROM users WHERE id = ?`, [userId]);
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    const isValid = await bcrypt.compare(current_password, user.password_hash);
    if (!isValid) {
      throw new AppError('Current password is incorrect', 400, 'INVALID_CURRENT_PASSWORD');
    }

    const password_hash = await bcrypt.hash(new_password, BCRYPT_ROUNDS);
    await db.query(`UPDATE users SET password_hash = ? WHERE id = ?`, [password_hash, userId]);

    // Revoke all sessions
    await db.query(`DELETE FROM sessions WHERE user_id = ?`, [userId]);

    res.json({ success: true, message: 'Password changed successfully. Please login again.' });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = req.currentUser;
    if (!user) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    // Get stats
    const stats = await db.queryOne(
      `SELECT
         (SELECT COUNT(*) FROM listings WHERE seller_id = ? AND status = 'published') as active_listings,
         (SELECT COUNT(*) FROM listings WHERE seller_id = ? AND status = 'sold') as sold_listings,
         (SELECT COUNT(*) FROM orders WHERE buyer_id = ?) as total_orders,
         (SELECT COUNT(*) FROM favorites WHERE user_id = ?) as favorites_count
       `,
      [user.id, user.id, user.id, user.id]
    );

    res.json({
      success: true,
      data: { user, stats }
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.currentUser.id;
    const { full_name, phone, department } = req.body;

    const updates = [];
    const params = [];

    if (full_name) {
      updates.push('full_name = ?');
      params.push(full_name);
    }
    if (phone) {
      updates.push('phone = ?');
      params.push(phone);
    }
    if (department) {
      updates.push('department = ?');
      params.push(department);
    }

    if (updates.length === 0) {
      throw new AppError('No fields to update', 400, 'NO_FIELDS');
    }

    params.push(userId);
    await db.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, params);

    const user = await db.queryOne(
      `SELECT id, role, full_name, university_id, email, phone, department, profile_image, is_verified, created_at
       FROM users WHERE id = ?`,
      [userId]
    );

    res.json({ success: true, message: 'Profile updated', data: { user } });
  } catch (error) {
    next(error);
  }
};

// Import jwt for logout
import jwt from 'jsonwebtoken';
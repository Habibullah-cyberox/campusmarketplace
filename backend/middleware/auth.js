import jwt from 'jsonwebtoken';
import db from '../config/db.js';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

export function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
}

export function generateRefreshToken(user) {
  return jwt.sign(
    { id: user.id, type: 'refresh' },
    JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
}

export async function storeRefreshToken(userId, refreshToken) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  await db.query(
    `INSERT INTO sessions (user_id, refresh_token, expires_at) VALUES (?, ?, ?)`,
    [userId, refreshToken, expiresAt]
  );
}

export async function revokeRefreshToken(refreshToken) {
  await db.query(`DELETE FROM sessions WHERE refresh_token = ?`, [refreshToken]);
}

export async function revokeAllUserTokens(userId) {
  await db.query(`DELETE FROM sessions WHERE user_id = ?`, [userId]);
}

export async function verifyRefreshToken(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
    const session = await db.queryOne(
      `SELECT * FROM sessions WHERE refresh_token = ? AND expires_at > NOW()`,
      [refreshToken]
    );
    if (!session) return null;
    return decoded;
  } catch (error) {
    return null;
  }
}

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access token required'
    });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token expired',
          code: 'TOKEN_EXPIRED'
        });
      }
      return res.status(403).json({
        success: false,
        message: 'Invalid token'
      });
    }
    req.user = decoded;
    next();
  });
}

export function optionalAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      req.user = null;
    } else {
      req.user = decoded;
    }
    next();
  });
}

export function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
}

export async function attachUser(req, res, next) {
  if (req.user && req.user.id) {
    const user = await db.queryOne(
      `SELECT id, role, full_name, university_id, email, department, profile_image, is_verified, is_active, is_banned
       FROM users WHERE id = ? AND is_active = TRUE AND is_banned = FALSE`,
      [req.user.id]
    );
    if (user) {
      req.currentUser = user;
    }
  }
  next();
}

export function validateUniversityEmail(email) {
  const domain = process.env.UNIVERSITY_EMAIL_DOMAIN || '@uttarauniversity.edu.bd';
  return email.endsWith(domain);
}

export function validateUniversityId(role, universityId) {
  if (role === 'student') {
    return /^STU\d{8}$/.test(universityId);
  } else if (role === 'teacher') {
    return /^TCH\d{3}$/.test(universityId);
  } else if (role === 'admin') {
    return /^ADMIN\d{3}$/.test(universityId);
  }
  return false;
}
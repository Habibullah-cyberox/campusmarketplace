import { body, param, query, validationResult } from 'express-validator';

export function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({
        field: e.path,
        message: e.msg
      }))
    });
  }
  next();
}

export const registerValidation = [
  body('full_name')
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Full name must be 2-150 characters'),
  body('role')
    .isIn(['student', 'teacher'])
    .withMessage('Role must be student or teacher'),
  body('university_id')
    .trim()
    .custom((value, { req }) => {
      const role = req.body.role;
      if (role === 'student' && !/^STU\d{8}$/.test(value)) {
        throw new Error('Student ID must be in format STU########');
      }
      if (role === 'teacher' && !/^TCH\d{3}$/.test(value)) {
        throw new Error('Teacher ID must be in format TCH###');
      }
      return true;
    }),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid university email required')
    .custom((value) => {
      const domain = process.env.UNIVERSITY_EMAIL_DOMAIN || '@uttarauniversity.edu.bd';
      if (!value.endsWith(domain)) {
        throw new Error(`Email must be a ${domain} address`);
      }
      return true;
    }),
  body('phone')
    .optional()
    .matches(/^\+?8801\d{9}$/)
    .withMessage('Valid Bangladeshi phone number required (e.g., +8801XXXXXXXXX)'),
  body('department')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Department is required'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be 8-128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
  body('confirm_password')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match'),
  handleValidationErrors
];

export const loginValidation = [
  body('identifier')
    .trim()
    .notEmpty()
    .withMessage('Email or University ID is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

export const otpValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email required'),
  body('code')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('6-digit OTP code required'),
  body('type')
    .isIn(['email_verification', 'password_reset', 'login_2fa'])
    .withMessage('Invalid OTP type'),
  handleValidationErrors
];

export const forgotPasswordValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid university email required')
    .custom((value) => {
      const domain = process.env.UNIVERSITY_EMAIL_DOMAIN || '@uttarauniversity.edu.bd';
      if (!value.endsWith(domain)) {
        throw new Error(`Email must be a ${domain} address`);
      }
      return true;
    }),
  handleValidationErrors
];

export const resetPasswordValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid university email required'),
  body('code')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('6-digit OTP code required'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be 8-128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
  body('confirm_password')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match'),
  handleValidationErrors
];

export const changePasswordValidation = [
  body('current_password')
    .notEmpty()
    .withMessage('Current password required'),
  body('new_password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be 8-128 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
  body('confirm_password')
    .custom((value, { req }) => value === req.body.new_password)
    .withMessage('Passwords do not match'),
  handleValidationErrors
];

export const updateProfileValidation = [
  body('full_name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Full name must be 2-150 characters'),
  body('phone')
    .optional()
    .matches(/^\+?8801\d{9}$/)
    .withMessage('Valid Bangladeshi phone number required'),
  body('department')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Department must be 2-100 characters'),
  handleValidationErrors
];

export const listingValidation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be 5-200 characters'),
  body('category_id')
    .isInt({ min: 1 })
    .withMessage('Valid category required'),
  body('description')
    .trim()
    .isLength({ min: 20, max: 5000 })
    .withMessage('Description must be 20-5000 characters'),
  body('price')
    .isFloat({ min: 0, max: 9999999.99 })
    .withMessage('Valid price required'),
  body('original_price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Original price must be positive'),
  body('condition')
    .isIn(['new', 'like_new', 'good', 'fair', 'poor'])
    .withMessage('Invalid condition'),
  body('department')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Department required'),
  body('is_negotiable')
    .optional()
    .isBoolean()
    .withMessage('is_negotiable must be boolean'),
  body('is_featured')
    .optional()
    .isBoolean()
    .withMessage('is_featured must be boolean'),
  handleValidationErrors
];

export const messageValidation = [
  body('receiver_id')
    .isInt({ min: 1 })
    .withMessage('Valid receiver required'),
  body('listing_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Valid listing ID required'),
  body('message')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message must be 1-2000 characters'),
  handleValidationErrors
];

export const reviewValidation = [
  body('order_id')
    .isInt({ min: 1 })
    .withMessage('Valid order required'),
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be 1-5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Comment max 1000 characters'),
  handleValidationErrors
];

export const reportValidation = [
  body('reported_type')
    .isIn(['listing', 'user', 'review', 'message'])
    .withMessage('Invalid reported type'),
  body('reported_id')
    .isInt({ min: 1 })
    .withMessage('Valid reported ID required'),
  body('reason')
    .isIn(['spam', 'inappropriate', 'fake', 'scam', 'duplicate', 'offensive', 'copyright', 'other'])
    .withMessage('Invalid reason'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description max 500 characters'),
  handleValidationErrors
];

export const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be 1-100'),
  handleValidationErrors
];

export const idParamValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Valid ID required'),
  handleValidationErrors
];

export const slugParamValidation = [
  param('slug')
    .trim()
    .notEmpty()
    .withMessage('Slug required'),
  handleValidationErrors
];
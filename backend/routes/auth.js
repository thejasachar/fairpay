const express = require('express');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');
const {
  sendOTP,
  verifyOTP,
  googleSignIn,
  getCurrentUser,
  updateProfile,
  logout,
  deleteAccount
} = require('../controllers/authController');

const router = express.Router();

// Validation middleware
const validatePhoneNumber = [
  body('phoneNumber')
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^\+?[1-9]\d{1,14}$/)
    .withMessage('Invalid phone number format')
];

const validateOTP = [
  body('phoneNumber')
    .notEmpty()
    .withMessage('Phone number is required'),
  body('otp')
    .notEmpty()
    .withMessage('OTP is required')
    .isLength({ min: 4, max: 6 })
    .withMessage('OTP must be 4-6 digits')
];

const validateProfileUpdate = [
  body('name')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Invalid email format'),
  body('language')
    .optional()
    .isIn(['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'pa'])
    .withMessage('Invalid language code'),
  body('skills')
    .optional()
    .isArray()
    .withMessage('Skills must be an array'),
  body('jobPreferences')
    .optional()
    .isArray()
    .withMessage('Job preferences must be an array'),
  body('availability')
    .optional()
    .isIn(['full-time', 'part-time', 'flexible', 'weekends'])
    .withMessage('Invalid availability option'),
  body('experience')
    .optional()
    .isIn(['beginner', 'intermediate', 'experienced', 'expert'])
    .withMessage('Invalid experience level'),
  body('education')
    .optional()
    .isIn(['none', 'primary', 'secondary', 'higher-secondary', 'graduate', 'post-graduate'])
    .withMessage('Invalid education level')
];

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// Routes

// POST /api/auth/send-otp
router.post('/send-otp', validatePhoneNumber, handleValidationErrors, sendOTP);

// POST /api/auth/verify-otp
router.post('/verify-otp', validateOTP, handleValidationErrors, verifyOTP);

// POST /api/auth/google-signin
router.post('/google-signin', [
  body('idToken').notEmpty().withMessage('Google ID token is required')
], handleValidationErrors, googleSignIn);

// GET /api/auth/me
router.get('/me', authenticateToken, getCurrentUser);

// PUT /api/auth/profile
router.put('/profile', authenticateToken, validateProfileUpdate, handleValidationErrors, updateProfile);

// POST /api/auth/logout
router.post('/logout', authenticateToken, logout);

// DELETE /api/auth/account
router.delete('/account', authenticateToken, deleteAccount);

module.exports = router; 
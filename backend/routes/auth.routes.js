const express = require('express');
const rateLimit = require('express-rate-limit');
const passport = require('../config/passport.config');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validator.middleware');
const { logActivity } = require('../middleware/activityLogger.middleware');

const router = express.Router();

// Rate limiting for auth routes (disabled in test environment)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 1000 : 5, // High limit for tests, normal for production
  message: 'Too many authentication attempts, please try again later.',
  skip: (req) => process.env.NODE_ENV === 'test' // Skip rate limiting in tests
});

// Public routes
router.post('/register', authLimiter, validate(schemas.register), authController.register);
router.post('/login', authLimiter, validate(schemas.login), logActivity('LOGIN'), authController.login);
router.post('/refresh-token', authController.refreshToken);

// OAuth routes
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));
router.get('/google/callback', 
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  authController.oauthCallback
);

router.get('/facebook', passport.authenticate('facebook', { 
  scope: ['email', 'public_profile'],
  authType: 'rerequest' // Re-request permissions if previously declined
}));
router.get('/facebook/callback',
  passport.authenticate('facebook', { session: false, failureRedirect: '/login' }),
  authController.oauthCallback
);

// Protected routes
router.get('/me', authenticate, authController.getMe);
router.post('/logout', authenticate, logActivity('LOGOUT'), authController.logout);

module.exports = router;


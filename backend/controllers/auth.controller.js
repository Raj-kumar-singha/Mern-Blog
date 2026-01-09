const authService = require('../services/auth.service');
const { sendSuccess, sendError } = require('../utils/response.util');

class AuthController {
  /**
   * Register new user
   */
  async register(req, res) {
    try {
      const result = await authService.register(req.body);
      
      // Log successful registration
      console.log(`[AUTH] User registered successfully: ${result.user?.email || 'unknown'}`);
      
      return sendSuccess(res, 'User registered successfully', result, 201);
    } catch (error) {
      console.error(`[AUTH] Registration failed for email: ${req.body?.email || 'unknown'}`, error.message);
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Login user
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      
      // Log successful login (without sensitive data)
      console.log(`[AUTH] Login successful for user: ${result.user?.email || 'unknown'}`);
      
      return sendSuccess(res, 'Login successful', result);
    } catch (error) {
      console.error(`[AUTH] Login failed for email: ${req.body?.email || 'unknown'}`, error.message);
      return sendError(res, error.message, 401);
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req, res) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshToken(refreshToken);
      return sendSuccess(res, 'Token refreshed successfully', result);
    } catch (error) {
      return sendError(res, error.message, 401);
    }
  }

  /**
   * Logout user
   */
  async logout(req, res) {
    try {
      const result = await authService.logout(req.userId);
      return sendSuccess(res, result.message);
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Get current user
   */
  async getMe(req, res) {
    try {
      return sendSuccess(res, 'User retrieved successfully', req.user);
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * OAuth callback handler
   */
  async oauthCallback(req, res) {
    try {
      if (!req.user) {
        return sendError(res, 'OAuth authentication failed', 401);
      }

      const result = await authService.handleOAuthLogin(req.user);
      
      // Redirect to frontend with tokens
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
      const redirectUrl = `${frontendUrl}/auth/callback?token=${result.accessToken}&refreshToken=${result.refreshToken}`;
      
      return res.redirect(redirectUrl);
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }
}

module.exports = new AuthController();


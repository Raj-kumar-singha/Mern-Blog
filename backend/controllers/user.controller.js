const userService = require('../services/user.service');
const { sendSuccess, sendError } = require('../utils/response.util');

class UserController {
  /**
   * Get current user profile
   */
  async getMe(req, res) {
    try {
      const user = await userService.getUserById(req.userId);
      return sendSuccess(res, 'User retrieved successfully', user);
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(req, res) {
    try {
      const user = await userService.getUserById(req.params.id);
      return sendSuccess(res, 'User retrieved successfully', user);
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Update user
   */
  async updateUser(req, res) {
    try {
      const userId = req.params.id || req.userId;
      const user = await userService.updateUser(
        userId,
        req.body,
        req.userId,
        req.user.role
      );
      return sendSuccess(res, 'User updated successfully', user);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Delete own account (self-deletion)
   */
  async deleteOwnAccount(req, res) {
    try {
      const result = await userService.deleteOwnAccount(req.userId);
      
      // Clear tokens from response (user will be logged out)
      res.clearCookie('accessToken');
      res.clearCookie('refreshToken');
      
      return sendSuccess(res, result.message);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }
}

module.exports = new UserController();


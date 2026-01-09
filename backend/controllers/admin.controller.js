const adminService = require('../services/admin.service');
const userService = require('../services/user.service');
const postService = require('../services/post.service');
const commentService = require('../services/comment.service');
const { sendSuccess, sendError } = require('../utils/response.util');

class AdminController {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats(req, res) {
    try {
      const stats = await adminService.getDashboardStats();
      return sendSuccess(res, 'Dashboard stats retrieved successfully', stats);
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Get all users (admin only)
   */
  async getAllUsers(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || '';

      const result = await userService.getAllUsers(page, limit, search);
      return sendSuccess(res, 'Users retrieved successfully', result);
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Delete user (admin only)
   * Prevents admins from deleting themselves
   */
  async deleteUser(req, res) {
    try {
      const result = await userService.deleteUser(
        req.params.id,
        req.userId,
        req.user.role
      );
      return sendSuccess(res, result.message);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Toggle user status (admin only)
   */
  async toggleUserStatus(req, res) {
    try {
      const user = await userService.toggleUserStatus(req.params.id);
      return sendSuccess(res, 'User status updated successfully', user);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Get all posts (admin only)
   */
  async getAllPosts(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const search = req.query.search || '';

      const result = await postService.getAllPosts(page, limit, search);
      return sendSuccess(res, 'Posts retrieved successfully', result);
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Get all comments (admin only)
   */
  async getAllComments(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;

      // Get all comments (including deleted for admin)
      const Comment = require('../models/Comment.model');
      const skip = (page - 1) * limit;

      const comments = await Comment.find()
        .populate('author', 'username email avatar')
        .populate('post', 'title slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const total = await Comment.countDocuments();

      return sendSuccess(res, 'Comments retrieved successfully', {
        comments,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }
}

module.exports = new AdminController();


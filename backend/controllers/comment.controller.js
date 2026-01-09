const commentService = require('../services/comment.service');
const { sendSuccess, sendError } = require('../utils/response.util');

class CommentController {
  /**
   * Create a new comment
   */
  async createComment(req, res) {
    try {
      const comment = await commentService.createComment(req.body, req.userId);
      return sendSuccess(res, 'Comment created successfully', comment, 201);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Get comments by post
   */
  async getCommentsByPost(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const postId = req.params.postId;

      const result = await commentService.getCommentsByPost(postId, page, limit);
      return sendSuccess(res, 'Comments retrieved successfully', result);
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Get comment by ID
   */
  async getCommentById(req, res) {
    try {
      const comment = await commentService.getCommentById(req.params.id);
      return sendSuccess(res, 'Comment retrieved successfully', comment);
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Update comment
   */
  async updateComment(req, res) {
    try {
      const comment = await commentService.updateComment(
        req.params.id,
        req.body,
        req.userId,
        req.user.role
      );
      return sendSuccess(res, 'Comment updated successfully', comment);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Delete comment
   */
  async deleteComment(req, res) {
    try {
      const result = await commentService.deleteComment(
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
   * Get comments by author
   */
  async getCommentsByAuthor(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 20;
      const authorId = req.params.authorId || req.userId;

      const result = await commentService.getCommentsByAuthor(authorId, page, limit);
      return sendSuccess(res, 'Comments retrieved successfully', result);
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }
}

module.exports = new CommentController();


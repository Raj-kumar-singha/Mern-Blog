const postService = require('../services/post.service');
const { sendSuccess, sendError } = require('../utils/response.util');

class PostController {
  /**
   * Create a new post
   */
  async createPost(req, res) {
    try {
      const post = await postService.createPost(req.body, req.userId);
      return sendSuccess(res, 'Post created successfully', post, 201);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Get all posts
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
   * Get post by ID
   */
  async getPostById(req, res) {
    try {
      const post = await postService.getPostById(req.params.id);
      return sendSuccess(res, 'Post retrieved successfully', post);
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Get post by slug
   */
  async getPostBySlug(req, res) {
    try {
      const post = await postService.getPostBySlug(req.params.slug);
      return sendSuccess(res, 'Post retrieved successfully', post);
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Update post
   */
  async updatePost(req, res) {
    try {
      const post = await postService.updatePost(
        req.params.id,
        req.body,
        req.userId,
        req.user.role
      );
      return sendSuccess(res, 'Post updated successfully', post);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Delete post
   */
  async deletePost(req, res) {
    try {
      const result = await postService.deletePost(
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
   * Get posts by author
   */
  async getPostsByAuthor(req, res) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const authorId = req.params.authorId || req.userId;

      const result = await postService.getPostsByAuthor(authorId, page, limit);
      return sendSuccess(res, 'Posts retrieved successfully', result);
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }
}

module.exports = new PostController();


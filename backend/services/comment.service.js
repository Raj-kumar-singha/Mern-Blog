const Comment = require('../models/Comment.model');
const Post = require('../models/Post.model');

class CommentService {
  /**
   * Create a new comment
   */
  async createComment(commentData, authorId) {
    // Verify post exists
    const post = await Post.findOne({ _id: commentData.post, isDeleted: false });
    if (!post) {
      throw new Error('Post not found');
    }

    const comment = await Comment.create({
      ...commentData,
      author: authorId
    });

    return await Comment.findById(comment._id)
      .populate('author', 'username email avatar')
      .populate('post', 'title slug');
  }

  /**
   * Get all comments for a post
   */
  async getCommentsByPost(postId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    // Verify post exists
    const post = await Post.findOne({ _id: postId, isDeleted: false });
    if (!post) {
      throw new Error('Post not found');
    }

    const comments = await Comment.find({ post: postId, isDeleted: false })
      .populate('author', 'username email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Comment.countDocuments({ post: postId, isDeleted: false });

    return {
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get comment by ID
   */
  async getCommentById(commentId) {
    const comment = await Comment.findOne({ _id: commentId, isDeleted: false })
      .populate('author', 'username email avatar')
      .populate('post', 'title slug');

    if (!comment) {
      throw new Error('Comment not found');
    }

    return comment;
  }

  /**
   * Update comment
   */
  async updateComment(commentId, updateData, userId, userRole) {
    const comment = await Comment.findById(commentId);

    if (!comment || comment.isDeleted) {
      throw new Error('Comment not found');
    }

    // Check ownership or admin
    if (comment.author.toString() !== userId && userRole !== 'ADMIN') {
      throw new Error('You can only update your own comments');
    }

    comment.content = updateData.content;
    await comment.save();

    return await Comment.findById(comment._id)
      .populate('author', 'username email avatar')
      .populate('post', 'title slug');
  }

  /**
   * Delete comment (soft delete)
   */
  async deleteComment(commentId, userId, userRole) {
    const comment = await Comment.findById(commentId);

    if (!comment || comment.isDeleted) {
      throw new Error('Comment not found');
    }

    // Check ownership or admin
    if (comment.author.toString() !== userId && userRole !== 'ADMIN') {
      throw new Error('You can only delete your own comments');
    }

    await comment.softDelete();

    return { message: 'Comment deleted successfully' };
  }

  /**
   * Get comments by author
   */
  async getCommentsByAuthor(authorId, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const comments = await Comment.find({ author: authorId, isDeleted: false })
      .populate('author', 'username email avatar')
      .populate('post', 'title slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Comment.countDocuments({ author: authorId, isDeleted: false });

    return {
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

module.exports = new CommentService();


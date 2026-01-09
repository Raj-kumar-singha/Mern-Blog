const Post = require('../models/Post.model');
const Comment = require('../models/Comment.model');

class PostService {
  /**
   * Create a new post
   */
  async createPost(postData, authorId) {
    const post = await Post.create({
      ...postData,
      author: authorId
    });

    return await Post.findById(post._id).populate('author', 'username email avatar');
  }

  /**
   * Get all posts with pagination
   */
  async getAllPosts(page = 1, limit = 10, search = '') {
    const skip = (page - 1) * limit;
    const query = {
      isDeleted: false
    };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const posts = await Post.find(query)
      .populate('author', 'username email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments(query);

    return {
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Get post by ID
   */
  async getPostById(postId) {
    const post = await Post.findOne({ _id: postId, isDeleted: false })
      .populate('author', 'username email avatar');

    if (!post) {
      throw new Error('Post not found');
    }

    // Increment views
    post.views += 1;
    await post.save();

    return post;
  }

  /**
   * Get post by slug
   */
  async getPostBySlug(slug) {
    const post = await Post.findOne({ slug, isDeleted: false })
      .populate('author', 'username email avatar');

    if (!post) {
      throw new Error('Post not found');
    }

    // Increment views
    post.views += 1;
    await post.save();

    return post;
  }

  /**
   * Update post
   */
  async updatePost(postId, updateData, userId, userRole) {
    const post = await Post.findById(postId);

    if (!post || post.isDeleted) {
      throw new Error('Post not found');
    }

    // Check ownership or admin
    if (post.author.toString() !== userId && userRole !== 'ADMIN') {
      throw new Error('You can only update your own posts');
    }

    // Update fields
    if (updateData.title) post.title = updateData.title;
    if (updateData.content) post.content = updateData.content;

    await post.save();

    return await Post.findById(post._id).populate('author', 'username email avatar');
  }

  /**
   * Delete post (soft delete)
   */
  async deletePost(postId, userId, userRole) {
    const post = await Post.findById(postId);

    if (!post || post.isDeleted) {
      throw new Error('Post not found');
    }

    // Check ownership or admin
    if (post.author.toString() !== userId && userRole !== 'ADMIN') {
      throw new Error('You can only delete your own posts');
    }

    // Soft delete post
    await post.softDelete();

    // Soft delete all comments on this post
    await Comment.updateMany(
      { post: postId },
      { isDeleted: true, deletedAt: new Date() }
    );

    return { message: 'Post deleted successfully' };
  }

  /**
   * Get posts by author
   */
  async getPostsByAuthor(authorId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const posts = await Post.find({ author: authorId, isDeleted: false })
      .populate('author', 'username email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Post.countDocuments({ author: authorId, isDeleted: false });

    return {
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}

module.exports = new PostService();


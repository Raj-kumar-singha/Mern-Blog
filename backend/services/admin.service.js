const User = require('../models/User.model');
const Post = require('../models/Post.model');
const Comment = require('../models/Comment.model');

class AdminService {
  /**
   * Get dashboard statistics
   */
  async getDashboardStats() {
    const [
      totalUsers,
      totalPosts,
      totalComments,
      activeUsers,
      activePosts,
      activeComments
    ] = await Promise.all([
      User.countDocuments(),
      Post.countDocuments(),
      Comment.countDocuments(),
      User.countDocuments({ isActive: true }),
      Post.countDocuments({ isDeleted: false }),
      Comment.countDocuments({ isDeleted: false })
    ]);

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers
      },
      posts: {
        total: totalPosts,
        active: activePosts,
        deleted: totalPosts - activePosts
      },
      comments: {
        total: totalComments,
        active: activeComments,
        deleted: totalComments - activeComments
      }
    };
  }
}

module.exports = new AdminService();


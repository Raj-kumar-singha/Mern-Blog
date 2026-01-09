const User = require('../models/User.model');

class UserService {
  /**
   * Get user by ID
   */
  async getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  /**
   * Get all users with pagination
   */
  async getAllUsers(page = 1, limit = 10, search = '') {
    const skip = (page - 1) * limit;
    const query = {};

    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Update user
   */
  async updateUser(userId, updateData, currentUserId, currentUserRole) {
    // Check if user can update (own profile or admin)
    if (userId !== currentUserId && currentUserRole !== 'ADMIN') {
      throw new Error('You can only update your own profile');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Update allowed fields
    if (updateData.username) user.username = updateData.username;
    if (updateData.email) user.email = updateData.email;

    await user.save();

    return user;
  }

  /**
   * Delete user (admin only)
   * Prevents admins from deleting themselves
   */
  async deleteUser(userId, currentUserId, currentUserRole) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Prevent admins from deleting themselves
    if (userId === currentUserId && currentUserRole === 'ADMIN') {
      console.warn(`[SECURITY] Admin ${currentUserId} attempted to delete their own account`);
      throw new Error('Admins cannot delete their own account. Please ask another admin to delete your account.');
    }

    console.log(`[ADMIN] User ${userId} (${user.email}) deleted by admin ${currentUserId}`);
    await User.findByIdAndDelete(userId);
    return { message: 'User deleted successfully' };
  }

  /**
   * Delete own account (self-deletion for regular users)
   */
  async deleteOwnAccount(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Prevent admins from deleting themselves through this endpoint
    if (user.role === 'ADMIN') {
      console.warn(`[SECURITY] Admin ${userId} attempted self-deletion through user endpoint`);
      throw new Error('Admins cannot delete their own account. Please contact another admin.');
    }

    console.log(`[USER] Account ${userId} (${user.email}) deleted by self`);
    await User.findByIdAndDelete(userId);
    return { message: 'Your account has been deleted successfully' };
  }

  /**
   * Toggle user active status (admin only)
   */
  async toggleUserStatus(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    user.isActive = !user.isActive;
    await user.save();

    return user;
  }
}

module.exports = new UserService();


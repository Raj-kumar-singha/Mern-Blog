const User = require('../models/User.model');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt.util');
const { sendError } = require('../utils/response.util');

class AuthService {
  /**
   * Register a new user
   */
  async register(userData) {
    const { username, email, password } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      throw new Error('User with this email or username already exists');
    }

    // Create user (this automatically saves to database)
    let user;
    try {
      user = await User.create({
        username,
        email,
        password
      });
    } catch (error) {
      // Handle duplicate key errors
      if (error.code === 11000) {
        throw new Error('User with this email or username already exists');
      }
      throw error;
    }

    // Verify user was created successfully
    if (!user || !user._id) {
      throw new Error('Failed to create user');
    }

    // Generate tokens using user ID (convert to string for consistency)
    const userId = user._id.toString();
    const accessToken = generateAccessToken({ userId, role: user.role });
    const refreshToken = generateRefreshToken({ userId });

    // Update and save refresh token
    try {
      user.refreshToken = refreshToken;
      await user.save({ validateBeforeSave: false });
    } catch (error) {
      // If saving refresh token fails, log error but don't fail registration
      // The user is already created, so we'll just continue without the refresh token
      console.error('[AUTH] Failed to save refresh token during registration:', error.message);
      // Don't throw - user is already created successfully
    }

    // Return user data (toJSON removes password and refreshToken from response)
    const userJson = user.toJSON();
    return {
      user: userJson,
      accessToken,
      refreshToken
    };
  }

  /**
   * Login user
   */
  async login(email, password) {
    // Find user with password field
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      throw new Error('Account is deactivated');
    }

    // Check password (only for local users)
    if (user.provider === 'local') {
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }
    } else {
      throw new Error('Please use OAuth login for this account');
    }

    // Generate tokens
    const accessToken = generateAccessToken({ userId: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user._id });

    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken
    };
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken) {
    if (!refreshToken) {
      throw new Error('Refresh token is required');
    }

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Find user with refresh token
    const user = await User.findById(decoded.userId).select('+refreshToken');

    if (!user || user.refreshToken !== refreshToken) {
      throw new Error('Invalid refresh token');
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken({ userId: user._id, role: user.role });
    const newRefreshToken = generateRefreshToken({ userId: user._id });

    // Update refresh token
    user.refreshToken = newRefreshToken;
    await user.save({ validateBeforeSave: false });

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    };
  }

  /**
   * Logout user
   */
  async logout(userId) {
    const user = await User.findById(userId);
    if (user) {
      user.refreshToken = undefined;
      await user.save({ validateBeforeSave: false });
    }
    return { message: 'Logged out successfully' };
  }

  /**
   * Handle OAuth login (after passport authentication)
   */
  async handleOAuthLogin(user) {
    const accessToken = generateAccessToken({ userId: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user._id });

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return {
      user: user.toJSON(),
      accessToken,
      refreshToken
    };
  }
}

module.exports = new AuthService();


const { sendError } = require('../utils/response.util');

/**
 * Middleware to check if user has required role
 * @param {Array} allowedRoles - Array of allowed roles (e.g., ['ADMIN'])
 */
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 'Access denied. Insufficient permissions.', 403);
    }

    next();
  };
};

/**
 * Middleware to check if user owns the resource or is admin
 */
const authorizeOwnerOrAdmin = (resourceUserId) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401);
    }

    const isOwner = req.userId === resourceUserId.toString();
    const isAdmin = req.user.role === 'ADMIN';

    if (!isOwner && !isAdmin) {
      return sendError(res, 'Access denied. You can only manage your own resources.', 403);
    }

    next();
  };
};

module.exports = {
  authorize,
  authorizeOwnerOrAdmin
};


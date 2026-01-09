const ActivityLog = require('../models/ActivityLog.model');

/**
 * Middleware to log user activities
 */
const logActivity = (action, resourceType = null) => {
  return async (req, res, next) => {
    // Log after response is sent
    res.on('finish', async () => {
      if (req.user && res.statusCode < 400) {
        try {
          await ActivityLog.create({
            user: req.user._id,
            action,
            resourceType,
            resourceId: req.params.id || req.body.id || null,
            ipAddress: req.ip || req.connection.remoteAddress,
            userAgent: req.get('user-agent')
          });
        } catch (error) {
          console.error('Error logging activity:', error);
        }
      }
    });

    next();
  };
};

module.exports = {
  logActivity
};


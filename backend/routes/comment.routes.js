const express = require('express');
const commentController = require('../controllers/comment.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validator.middleware');
const { logActivity } = require('../middleware/activityLogger.middleware');

const router = express.Router();

// Public routes
router.get('/post/:postId', commentController.getCommentsByPost);
router.get('/:id', commentController.getCommentById);

// Protected routes
router.use(authenticate);

router.post('/', 
  validate(schemas.createComment),
  logActivity('COMMENT_CREATE', 'COMMENT'),
  commentController.createComment
);

router.put('/:id', 
  validate(schemas.updateComment),
  logActivity('COMMENT_UPDATE', 'COMMENT'),
  commentController.updateComment
);

router.delete('/:id', 
  logActivity('COMMENT_DELETE', 'COMMENT'),
  commentController.deleteComment
);

// Get own comments
router.get('/me/comments', commentController.getCommentsByAuthor);

module.exports = router;


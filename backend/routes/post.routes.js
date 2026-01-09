const express = require('express');
const postController = require('../controllers/post.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validator.middleware');
const { logActivity } = require('../middleware/activityLogger.middleware');

const router = express.Router();

// Public routes
router.get('/', postController.getAllPosts);
router.get('/slug/:slug', postController.getPostBySlug);
router.get('/author/:authorId', postController.getPostsByAuthor);
router.get('/:id', postController.getPostById);

// Protected routes
router.use(authenticate);

router.post('/', 
  validate(schemas.createPost), 
  logActivity('POST_CREATE', 'POST'),
  postController.createPost
);

router.put('/:id', 
  validate(schemas.updatePost),
  logActivity('POST_UPDATE', 'POST'),
  postController.updatePost
);

router.delete('/:id', 
  logActivity('POST_DELETE', 'POST'),
  postController.deletePost
);

// Get own posts
router.get('/me/posts', postController.getPostsByAuthor);

module.exports = router;


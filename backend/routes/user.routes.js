const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validate, schemas } = require('../middleware/validator.middleware');

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get current user profile
router.get('/me', userController.getMe);

// Delete own account (self-deletion)
router.delete('/me', userController.deleteOwnAccount);

// Get user by ID
router.get('/:id', userController.getUserById);

// Update user
router.put('/:id', validate(schemas.updateUser), userController.updateUser);
router.put('/', validate(schemas.updateUser), userController.updateUser);

module.exports = router;


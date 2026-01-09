const Joi = require('joi');
const { sendError } = require('../utils/response.util');

/**
 * Generic validation middleware using Joi
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => detail.message);
      return sendError(res, 'Validation error', 400, errors);
    }

    req.body = value;
    next();
  };
};

// Validation schemas
const schemas = {
  register: Joi.object({
    username: Joi.string().min(3).max(30).required().trim(),
    email: Joi.string().email().required().trim().lowercase(),
    password: Joi.string().min(6).required()
  }),

  login: Joi.object({
    email: Joi.string().email().required().trim().lowercase(),
    password: Joi.string().required()
  }),

  createPost: Joi.object({
    title: Joi.string().max(200).required().trim(),
    content: Joi.string().required().trim()
  }),

  updatePost: Joi.object({
    title: Joi.string().max(200).trim(),
    content: Joi.string().trim()
  }),

  createComment: Joi.object({
    content: Joi.string().max(1000).required().trim(),
    post: Joi.string().required()
  }),

  updateComment: Joi.object({
    content: Joi.string().max(1000).required().trim()
  }),

  updateUser: Joi.object({
    username: Joi.string().min(3).max(30).trim(),
    email: Joi.string().email().trim().lowercase()
  })
};

module.exports = {
  validate,
  schemas
};


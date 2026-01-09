const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User.model');
const Post = require('../models/Post.model');
const Comment = require('../models/Comment.model');
const { generateAccessToken } = require('../utils/jwt.util');

// Import app after setting test environment
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/mern-blog-test';

const app = require('../server');

describe('Comment API', () => {
  let authToken;
  let userId;
  let postId;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});

    // Create test user
    const userData = {
      username: `testuser${Date.now()}`,
      email: `test${Date.now()}@example.com`,
      password: 'password123'
    };

    const registerResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(userData)
      .expect(201);

    const registeredUser = registerResponse.body.data.user;
    userId = registeredUser._id;
    authToken = generateAccessToken({ userId: registeredUser._id, role: registeredUser.role || 'USER' });

    // Create a test post
    const postData = {
      title: 'Test Post for Comments',
      content: 'This is a test post content'
    };

    const postResponse = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${authToken}`)
      .send(postData)
      .expect(201);

    postId = postResponse.body.data._id;
    await new Promise(resolve => setTimeout(resolve, 100));
  });

  describe('POST /api/v1/comments', () => {
    it('should create a new comment', async () => {
      const commentData = {
        content: 'This is a test comment',
        post: postId
      };

      const response = await request(app)
        .post('/api/v1/comments')
        .set('Authorization', `Bearer ${authToken}`)
        .send(commentData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.content).toBe(commentData.content);
      expect(response.body.data.post).toBeDefined();
    });

    it('should not create comment without authentication', async () => {
      const commentData = {
        content: 'This is a test comment',
        post: postId
      };

      const response = await request(app)
        .post('/api/v1/comments')
        .send(commentData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/comments/post/:postId', () => {
    it('should get all comments for a post', async () => {
      // Create a comment first
      const commentData = {
        content: 'Test comment',
        post: postId
      };

      await request(app)
        .post('/api/v1/comments')
        .set('Authorization', `Bearer ${authToken}`)
        .send(commentData)
        .expect(201);

      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await request(app)
        .get(`/api/v1/comments/post/${postId}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.comments).toBeInstanceOf(Array);
      expect(response.body.data.comments.length).toBeGreaterThan(0);
    });
  });
});


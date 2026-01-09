const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User.model');
const Post = require('../models/Post.model');
const { generateAccessToken } = require('../utils/jwt.util');

// Import app after setting test environment
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/mern-blog-test';

const app = require('../server');

describe('Post API', () => {
  let authToken;
  let userId;

  beforeAll(async () => {
    // Connect to test database
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    // Clear all data before starting tests
    await User.deleteMany({});
    await Post.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Post.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    // Clear data before each test
    await User.deleteMany({});
    await Post.deleteMany({});

    // Create test user through registration to ensure password is hashed correctly
    const userData = {
      username: `testuser${Date.now()}`, // Unique username for each test
      email: `test${Date.now()}@example.com`, // Unique email for each test
      password: 'password123'
    };

    // Register user
    const registerResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(userData)
      .expect(201);

    expect(registerResponse.body.success).toBe(true);
    expect(registerResponse.body.data).toBeDefined();
    expect(registerResponse.body.data.user).toBeDefined();

    // Use user data from registration response
    const registeredUser = registerResponse.body.data.user;
    userId = registeredUser._id;

    // Small delay to ensure user is fully saved in database
    await new Promise(resolve => setTimeout(resolve, 100));

    // Generate token using the user ID from registration response
    authToken = generateAccessToken({ userId: registeredUser._id, role: registeredUser.role || 'USER' });
  });

  afterEach(async () => {
    // Clean up after each test
    await User.deleteMany({});
    await Post.deleteMany({});
  });

  describe('POST /api/v1/posts', () => {
    it('should create a new post', async () => {
      const postData = {
        title: 'Test Post',
        content: 'This is a test post content'
      };

      const response = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(postData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(postData.title);
      expect(response.body.data).toHaveProperty('slug');
    });

    it('should not create post without authentication', async () => {
      const postData = {
        title: 'Test Post',
        content: 'This is a test post content'
      };

      const response = await request(app)
        .post('/api/v1/posts')
        .send(postData)
        .expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/posts', () => {
    it('should get all posts', async () => {
      await Post.create({
        title: 'Test Post 1',
        content: 'Content 1',
        author: userId
      });

      await Post.create({
        title: 'Test Post 2',
        content: 'Content 2',
        author: userId
      });

      const response = await request(app)
        .get('/api/v1/posts')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.posts.length).toBe(2);
    });
  });
});

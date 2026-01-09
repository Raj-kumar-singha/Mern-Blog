const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User.model');
const Post = require('../models/Post.model');
const { generateAccessToken } = require('../utils/jwt.util');

// Import app after setting test environment
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/mern-blog-test';

const app = require('../server');

describe('RBAC (Role-Based Access Control)', () => {
  let adminToken;
  let adminId;
  let userToken;
  let userId;
  let postId;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
    await User.deleteMany({});
    await Post.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Post.deleteMany({});
    await mongoose.connection.close();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Post.deleteMany({});

    // Create admin user
    const adminData = {
      username: `admin${Date.now()}`,
      email: `admin${Date.now()}@example.com`,
      password: 'admin123'
    };

    const adminResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(adminData)
      .expect(201);

    const admin = await User.findById(adminResponse.body.data.user._id);
    admin.role = 'ADMIN';
    await admin.save();

    adminId = admin._id;
    adminToken = generateAccessToken({ userId: admin._id.toString(), role: 'ADMIN' });

    // Create regular user
    const userData = {
      username: `user${Date.now()}`,
      email: `user${Date.now()}@example.com`,
      password: 'user123'
    };

    const userResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(userData)
      .expect(201);

    const regularUser = userResponse.body.data.user;
    userId = regularUser._id;
    userToken = generateAccessToken({ userId: regularUser._id.toString(), role: 'USER' });

    // Create a post by regular user
    const postData = {
      title: 'User Post',
      content: 'This is a user post'
    };

    const postResponse = await request(app)
      .post('/api/v1/posts')
      .set('Authorization', `Bearer ${userToken}`)
      .send(postData)
      .expect(201);

    postId = postResponse.body.data._id;
    await new Promise(resolve => setTimeout(resolve, 100));
  });

  describe('Admin Access', () => {
    it('should allow admin to access admin dashboard', async () => {
      const response = await request(app)
        .get('/api/v1/admin/dashboard')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('users');
      expect(response.body.data).toHaveProperty('posts');
      expect(response.body.data).toHaveProperty('comments');
    });

    it('should allow admin to delete any user post', async () => {
      const response = await request(app)
        .delete(`/api/v1/posts/${postId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should prevent regular user from accessing admin routes', async () => {
      const response = await request(app)
        .get('/api/v1/admin/dashboard')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe('User Access', () => {
    it('should allow user to delete their own post', async () => {
      // Create another post by the same user
      const postData = {
        title: 'My Own Post',
        content: 'This is my own post'
      };

      const createResponse = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${userToken}`)
        .send(postData)
        .expect(201);

      const myPostId = createResponse.body.data._id;
      await new Promise(resolve => setTimeout(resolve, 100));

      const deleteResponse = await request(app)
        .delete(`/api/v1/posts/${myPostId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);

      expect(deleteResponse.body.success).toBe(true);
    });

    it('should prevent user from deleting other user post', async () => {
      // Create post by admin
      const adminPostData = {
        title: 'Admin Post',
        content: 'This is admin post'
      };

      const adminPostResponse = await request(app)
        .post('/api/v1/posts')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(adminPostData)
        .expect(201);

      const adminPostId = adminPostResponse.body.data._id;
      await new Promise(resolve => setTimeout(resolve, 100));

      // Try to delete admin's post as regular user
      const response = await request(app)
        .delete(`/api/v1/posts/${adminPostId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(400);

      expect(response.body.success).toBe(false);
    });
  });
});


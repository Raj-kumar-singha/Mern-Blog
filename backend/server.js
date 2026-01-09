// Load environment variables FIRST before any other imports
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const passport = require('./config/passport.config');

const app = express();

// Initialize Passport
app.use(passport.initialize());

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// HTTP request logger middleware (Morgan)
// Custom format for better debugging
morgan.token('body', (req) => {
  // Only log body for POST/PUT/PATCH requests and exclude sensitive data
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    const body = { ...req.body };
    // Remove sensitive fields from logs
    if (body.password) body.password = '[REDACTED]';
    if (body.refreshToken) body.refreshToken = '[REDACTED]';
    return JSON.stringify(body);
  }
  return '-';
});

// Use custom format in development for better debugging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan(':method :url :status :response-time ms - :res[content-length] - Body: :body'));
} else {
  // Use combined format for production
  app.use(morgan('combined'));
}

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection - only connect if not already connected (for tests)
if (mongoose.connection.readyState === 0) {
  const mongoUri = process.env.NODE_ENV === 'test' 
    ? (process.env.MONGODB_TEST_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/mern-blog-test')
    : (process.env.MONGODB_URI || 'mongodb://localhost:27017/mern-blog');
  
  mongoose.connect(mongoUri)
    .then(() => {
      if (process.env.NODE_ENV !== 'test') {
        console.log('MongoDB connected successfully');
      }
    })
    .catch((err) => {
      if (process.env.NODE_ENV !== 'test') {
        console.error('MongoDB connection error:', err);
      }
    });
}

// Routes
const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const postRoutes = require('./routes/post.routes');
const commentRoutes = require('./routes/comment.routes');
const adminRoutes = require('./routes/admin.routes');

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/posts', postRoutes);
app.use('/api/v1/comments', commentRoutes);
app.use('/api/v1/admin', adminRoutes);

// Health check endpoint
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware (must be last)
const errorHandler = require('./middleware/errorHandler.middleware');
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

// Only start server if not in test environment
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;


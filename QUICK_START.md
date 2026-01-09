# Quick Start Guide - MERN Blog Application

Get the application running in **5 minutes** with this quick start guide.

## ⚡ Prerequisites Check

Before starting, verify you have:
- ✅ **Node.js** v14+ installed: `node --version`
- ✅ **npm** installed: `npm --version`
- ✅ **MongoDB** running locally OR MongoDB Atlas account
- ✅ **Git** installed: `git --version`

## 🚀 Quick Setup (5 Steps)

### Step 1: Clone and Install (2 minutes)

```bash
# Clone the repository
git clone <repository-url>
cd mern-blog-app

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Setup Environment Variables (1 minute)

```bash
# Backend: Copy and edit .env
cd backend
cp env.example .env

# Edit .env with your preferred editor
# Minimum required: Just update JWT secrets
```

**Minimum `.env` configuration:**
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/mern-blog
JWT_SECRET=your-super-secret-jwt-key-minimum-32-characters-long-please
JWT_REFRESH_SECRET=your-super-secret-refresh-token-key-minimum-32-characters-long
JWT_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

### Step 3: Start MongoDB (30 seconds)

**Option A: Local MongoDB**
```bash
# Windows
mongod

# macOS/Linux
sudo systemctl start mongod
# OR
mongod --dbpath /path/to/data
```

**Option B: MongoDB Atlas** (Cloud - No installation needed)
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env`

### Step 4: Start Backend Server (30 seconds)

```bash
cd backend
npm run dev
```

**Expected output:**
```
Server running on port 5000
MongoDB connected successfully
```

### Step 5: Start Frontend (30 seconds)

**New terminal window:**
```bash
cd frontend
npm run dev
```

**Expected output:**
```
  VITE v7.x.x  ready in xxx ms
  ➜  Local:   http://localhost:3000/
```

## ✅ Verify Installation

1. **Open browser:** `http://localhost:3000`
2. **You should see:** The blog homepage
3. **Test registration:** Click "Register" and create an account
4. **You're done!** 🎉

## 🔑 Create Admin Account

After basic setup, create an admin account:

```bash
cd backend
node scripts/createAdmin.js
```

**Admin credentials:**
- Email: `admin@example.com`
- Password: `admin123`

**Access admin panel:**
1. Login with admin credentials
2. Navigate to: `http://localhost:3000/admin/dashboard`

## 📋 Features You Can Test Immediately

### Regular User Features
- ✅ Register / Login
- ✅ Create blog posts
- ✅ Edit your posts
- ✅ Delete your posts
- ✅ Comment on posts
- ✅ Edit/delete your comments
- ✅ View your profile

### Admin Features (after creating admin account)
- ✅ View dashboard with statistics
- ✅ Manage all users
- ✅ Manage all posts
- ✅ Manage all comments
- ✅ Delete any content

## 🐛 Troubleshooting

### Backend won't start

**Problem:** `Error: connect ECONNREFUSED 127.0.0.1:27017`  
**Solution:** MongoDB not running. Start MongoDB first.

**Problem:** `JWT_SECRET must be defined`  
**Solution:** Check `.env` file exists and has `JWT_SECRET` set.

### Frontend won't start

**Problem:** `Cannot find module...`  
**Solution:** Run `npm install` in frontend directory.

### Can't login after registration

**Problem:** `401 Unauthorized`  
**Solution:** 
1. Check backend is running
2. Check MongoDB connection
3. Clear browser localStorage
4. Try registering again with different email

### OAuth not working

**Problem:** OAuth buttons don't work  
**Solution:** OAuth is optional. You need to:
1. Set up Google/Facebook developer accounts
2. Get OAuth credentials
3. Add them to `.env`
4. See `FACEBOOK_OAUTH_SETUP.md` for details

## 📁 Project URLs

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api/v1
- **Admin Panel:** http://localhost:3000/admin/dashboard
- **API Health:** http://localhost:5000/api/v1/health

## 🔐 Test Accounts

After running `createAdmin.js`:

**Admin Account:**
- Email: admin@example.com
- Password: admin123

**Create your own regular user:**
- Register at: http://localhost:3000/register

## 📚 Next Steps

1. **Read full documentation:** See `README.md`
2. **Configure OAuth (optional):** See `FACEBOOK_OAUTH_SETUP.md`
3. **Run tests:** `cd backend && npm test`
4. **Deploy to production:** See `DEPLOYMENT.md`

## 🎯 Common Tasks

### Create a new post
1. Login to your account
2. Click "Create Post"
3. Fill in title and content
4. Click "Submit"

### Add a comment
1. Open any blog post
2. Scroll to comments section
3. Type your comment
4. Click "Add Comment"

### Access admin panel
1. Login as admin
2. Click your username → Admin Dashboard
3. Or navigate to: http://localhost:3000/admin/dashboard

### Stop the servers
- **Frontend:** Press `Ctrl + C` in frontend terminal
- **Backend:** Press `Ctrl + C` in backend terminal
- **MongoDB:** `mongod --shutdown` or `sudo systemctl stop mongod`

## 📊 Default Data

The application starts with:
- ✅ Empty database (no pre-loaded data)
- ✅ User roles: ADMIN and USER
- ✅ Soft delete enabled for posts and comments
- ✅ Rate limiting on auth endpoints (5 requests/15 min)
- ✅ JWT tokens with automatic refresh

## 🎨 UI Features

- ✅ Responsive design (mobile-friendly)
- ✅ Tailwind CSS styling
- ✅ Toast notifications for user feedback
- ✅ Loading states
- ✅ Form validation
- ✅ Password visibility toggle
- ✅ Backend status indicator

## ⚙️ Development Tips

### Auto-restart on file changes
Backend already uses `nodemon` with `npm run dev`

### Clear browser cache
If you see old data after updates:
1. Open DevTools (F12)
2. Right-click refresh button
3. Select "Empty Cache and Hard Reload"

### View MongoDB data
```bash
mongosh
use mern-blog
db.users.find()
db.posts.find()
db.comments.find()
```

### View backend logs
Backend logs are shown in the terminal where you run `npm run dev`

## 🔍 API Testing

Test APIs using tools like:
- **Postman** - GUI for API testing
- **curl** - Command line tool
- **Thunder Client** - VS Code extension

Example API call:
```bash
curl http://localhost:5000/api/v1/health
```

## 📞 Support

If you encounter issues:
1. Check this guide first
2. Read the [Troubleshooting](#troubleshooting) section
3. Review `README.md` for detailed documentation
4. Check backend terminal for error messages
5. Check frontend browser console for errors

---

**That's it!** You now have a fully functional MERN stack blog application running locally. Happy coding! 🚀


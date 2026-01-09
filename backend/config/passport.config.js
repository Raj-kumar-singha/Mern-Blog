const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const FacebookStrategy = require('passport-facebook').Strategy;
const User = require('../models/User.model');

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

// Google OAuth Strategy (only if credentials are provided)
const googleClientId = process.env.GOOGLE_CLIENT_ID?.trim();
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

if (googleClientId && googleClientSecret && googleClientId !== '' && googleClientSecret !== '') {
  passport.use(new GoogleStrategy({
    clientID: googleClientId,
    clientSecret: googleClientSecret,
    callbackURL: process.env.GOOGLE_CALLBACK_URL?.trim() || 'http://localhost:5000/api/v1/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ 
      $or: [
        { email: profile.emails[0].value },
        { providerId: profile.id, provider: 'google' }
      ]
    });

    if (user) {
      // Update provider info if logging in with OAuth for first time
      if (!user.providerId) {
        user.provider = 'google';
        user.providerId = profile.id;
        if (profile.photos && profile.photos[0]) {
          user.avatar = profile.photos[0].value;
        }
        await user.save();
      }
      return done(null, user);
    }

    // Create new user (don't include password field for OAuth users)
    user = await User.create({
      username: profile.displayName || profile.emails[0].value.split('@')[0],
      email: profile.emails[0].value,
      provider: 'google',
      providerId: profile.id,
      avatar: profile.photos && profile.photos[0] ? profile.photos[0].value : ''
      // No password field - OAuth users don't have passwords
    });

    return done(null, user);
  } catch (error) {
    return done(error, null);
  }
  }));
} else {
  console.log('Google OAuth not configured. Skipping Google strategy initialization.');
}

// Facebook OAuth Strategy (only if credentials are provided)
const facebookAppId = process.env.FACEBOOK_APP_ID?.trim();
const facebookAppSecret = process.env.FACEBOOK_APP_SECRET?.trim();

if (facebookAppId && facebookAppSecret && facebookAppId !== '' && facebookAppSecret !== '') {
  passport.use(new FacebookStrategy({
    clientID: facebookAppId,
    clientSecret: facebookAppSecret,
    callbackURL: process.env.FACEBOOK_CALLBACK_URL?.trim() || 'http://localhost:5000/api/v1/auth/facebook/callback',
    profileFields: ['id', 'name', 'displayName', 'emails', 'picture.type(large)'],
    enableProof: true // Enable proof parameter for better security
  }, async (accessToken, refreshToken, profile, done) => {
  try {
    // Extract email from profile (Facebook may not always provide email)
    let email = null;
    if (profile.emails && profile.emails.length > 0) {
      email = profile.emails[0].value;
    } else if (profile._json && profile._json.email) {
      email = profile._json.email;
    }
    
    // Extract display name
    const displayName = profile.displayName || profile.name || profile._json?.name || `user_${profile.id}`;
    
    // Extract avatar
    let avatar = '';
    if (profile.photos && profile.photos.length > 0) {
      avatar = profile.photos[0].value;
    } else if (profile._json && profile._json.picture && profile._json.picture.data) {
      avatar = profile._json.picture.data.url;
    }

    // Find existing user by email or provider ID
    let user = null;
    if (email) {
      user = await User.findOne({ 
        $or: [
          { email: email },
          { providerId: profile.id, provider: 'facebook' }
        ]
      });
    } else {
      user = await User.findOne({ 
        providerId: profile.id, 
        provider: 'facebook' 
      });
    }

    if (user) {
      // Update provider info if logging in with OAuth for first time
      if (!user.providerId) {
        user.provider = 'facebook';
        user.providerId = profile.id;
        if (avatar) {
          user.avatar = avatar;
        }
        if (email && !user.email) {
          user.email = email;
        }
        await user.save();
      } else if (avatar && !user.avatar) {
        // Update avatar if missing
        user.avatar = avatar;
        await user.save();
      }
      return done(null, user);
    }

    // Create new user (don't include password field for OAuth users)
    // If no email, create a placeholder email
    const userEmail = email || `${profile.id}@facebook.com`;
    user = await User.create({
      username: displayName.replace(/\s+/g, '_').toLowerCase().substring(0, 30) || `user_${profile.id}`,
      email: userEmail,
      provider: 'facebook',
      providerId: profile.id,
      avatar: avatar
      // No password field - OAuth users don't have passwords
    });

    return done(null, user);
  } catch (error) {
    console.error('[FACEBOOK OAUTH] Error:', error);
    return done(error, null);
  }
  }));
} else {
  console.log('Facebook OAuth not configured. Skipping Facebook strategy initialization.');
}

module.exports = passport;


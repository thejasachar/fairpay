const admin = require('firebase-admin');
const User = require('../models/User');

// Initialize Firebase Admin SDK
let serviceAccount;
let firebaseInitialized = false;

try {
  serviceAccount = require('../config/firebase-service-account.json');
  firebaseInitialized = true;
} catch (error) {
  // In production, use environment variables
  serviceAccount = {
    type: process.env.FIREBASE_TYPE,
    project_id: process.env.FIREBASE_PROJECT_ID,
    private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
    private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    client_email: process.env.FIREBASE_CLIENT_EMAIL,
    client_id: process.env.FIREBASE_CLIENT_ID,
    auth_uri: process.env.FIREBASE_AUTH_URI,
    token_uri: process.env.FIREBASE_TOKEN_URI,
    auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_X509_CERT_URL,
    client_x509_cert_url: process.env.FIREBASE_CLIENT_X509_CERT_URL
  };
  
  // Check if we have the minimum required credentials
  if (serviceAccount.project_id && serviceAccount.private_key && serviceAccount.client_email) {
    firebaseInitialized = true;
  }
}

if (!admin.apps.length && firebaseInitialized) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    console.log('✅ Firebase Admin SDK initialized successfully');
  } catch (error) {
    console.error('❌ Firebase Admin SDK initialization failed:', error.message);
    firebaseInitialized = false;
  }
} else if (!firebaseInitialized) {
  console.log('⚠️ Firebase credentials not found. Using mock authentication for development.');
}

// Middleware to authenticate Firebase token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // If Firebase is not initialized, use mock authentication for development
    if (!firebaseInitialized) {
      // Mock authentication for development
      const mockUser = await User.findOne({ phoneNumber: '+919876543210' });
      if (mockUser) {
        req.user = mockUser;
        return next();
      } else {
        // Create a mock user for development
        const user = new User({
          phoneNumber: '+919876543210',
          name: 'Demo User',
          isVerified: true
        });
        await user.save();
        req.user = user;
        return next();
      }
    }

    // Verify Firebase token
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // Find or create user in our database
    let user = await User.findOne({ phoneNumber: decodedToken.phone_number });
    
    if (!user) {
      // Create new user if not exists
      user = new User({
        phoneNumber: decodedToken.phone_number,
        name: decodedToken.name || 'User',
        isVerified: true
      });
      await user.save();
    }

    // Update last active
    await user.updateLastActive();

    // Add user to request object
    req.user = user;
    next();

  } catch (error) {
    console.error('Authentication error:', error);
    
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }
    
    if (error.code === 'auth/id-token-revoked') {
      return res.status(401).json({
        success: false,
        message: 'Token revoked'
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
};

// Optional authentication middleware
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decodedToken = await admin.auth().verifyIdToken(token);
      const user = await User.findOne({ phoneNumber: decodedToken.phone_number });
      if (user) {
        req.user = user;
      }
    }
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

// Role-based authorization middleware
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }

    next();
  };
};

// KYC verification middleware
const requireKYC = async (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }

  if (req.user.kycStatus !== 'approved') {
    return res.status(403).json({
      success: false,
      message: 'KYC verification required',
      data: {
        kycStatus: req.user.kycStatus
      }
    });
  }

  next();
};

// Rate limiting for authentication endpoints
const authRateLimit = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.'
  }
};

module.exports = {
  authenticateToken,
  optionalAuth,
  requireRole,
  requireKYC,
  authRateLimit
}; 
const admin = require('firebase-admin');
const User = require('../models/User');
const OTP = require('../models/OTP');
const { sendWelcomeEmail } = require('../services/emailService');
const { generateOTP: generateSMSOTP, sendOTP: sendSMSOTP, verifyOTP: verifySMSOTP } = require('../services/smsService');

// Send OTP via SMS
const sendOTP = async (req, res) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      return res.status(400).json({
        success: false,
        message: 'Phone number is required'
      });
    }

    // Format phone number
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;

    // Check if there's an existing unused OTP
    const existingOTP = await OTP.findOne({ 
      phoneNumber: formattedPhone, 
      isUsed: false,
      expiresAt: { $gt: new Date() }
    });

    if (existingOTP) {
      return res.status(400).json({
        success: false,
        message: 'Please wait before requesting another OTP'
      });
    }

    // Generate new OTP
    const otp = generateSMSOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save OTP to database
    const otpRecord = new OTP({
      phoneNumber: formattedPhone,
      otp,
      expiresAt
    });
    await otpRecord.save();

    // Send OTP via SMS
    const smsResult = await sendSMSOTP(formattedPhone, otp);

    if (smsResult.success) {
      res.status(200).json({
        success: true,
        message: 'OTP sent successfully',
        data: {
          phoneNumber: formattedPhone,
          expiresIn: 600 // 10 minutes in seconds
        }
      });
    } else {
      // If SMS fails, delete the OTP record
      await OTP.findByIdAndDelete(otpRecord._id);
      
      res.status(500).json({
        success: false,
        message: 'Failed to send OTP. Please try again.',
        error: smsResult.error
      });
    }

  } catch (error) {
    console.error('Send OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send OTP',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Verify OTP and authenticate user
const verifyOTP = async (req, res) => {
  try {
    const { phoneNumber, otp, name, language } = req.body;

    if (!phoneNumber || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone number and OTP are required'
      });
    }

    // Format phone number
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;

    // Find the OTP record
    const otpRecord = await OTP.findOne({
      phoneNumber: formattedPhone,
      isUsed: false,
      expiresAt: { $gt: new Date() }
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'OTP expired or not found. Please request a new OTP.'
      });
    }

    // Check attempts
    if (otpRecord.attempts >= 5) {
      return res.status(400).json({
        success: false,
        message: 'Too many attempts. Please request a new OTP.'
      });
    }

    // Verify OTP
    if (!verifySMSOTP(otpRecord.otp, otp)) {
      // Increment attempts
      otpRecord.attempts += 1;
      await otpRecord.save();

      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please try again.'
      });
    }

    // Mark OTP as used
    otpRecord.isUsed = true;
    await otpRecord.save();

    // Find or create user
    let user = await User.findOne({ phoneNumber: formattedPhone });
    
    if (!user) {
      // Create new user
      user = new User({
        phoneNumber: formattedPhone,
        name: name || 'User',
        language: language || 'en',
        isVerified: true
      });
      await user.save();

      // Send welcome email if email is provided
      if (user.email) {
        await sendWelcomeEmail(user);
      }
    } else {
      // Update user verification status
      user.isVerified = true;
      if (name) user.name = name;
      if (language) user.language = language;
      await user.save();
    }

    // Generate Firebase custom token
    const customToken = await admin.auth().createCustomToken(user._id.toString(), {
      phoneNumber: user.phoneNumber,
      name: user.name
    });

    // Update last active
    await user.updateLastActive();

    res.status(200).json({
      success: true,
      message: 'Authentication successful',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          phoneNumber: user.phoneNumber,
          email: user.email,
          language: user.language,
          isVerified: user.isVerified,
          kycStatus: user.kycStatus,
          walletBalance: user.walletBalance,
          referralCode: user.referralCode,
          skills: user.skills,
          jobPreferences: user.jobPreferences,
          availability: user.availability,
          profileCompletion: user.profileCompletion
        },
        tokens: {
          accessToken: customToken,
          refreshToken: customToken // For demo, using same token
        }
      }
    });

  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Get current user profile
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-__v');

    res.status(200).json({
      success: true,
      data: {
        user: {
          _id: user._id,
          name: user.name,
          phoneNumber: user.phoneNumber,
          email: user.email,
          language: user.language,
          isVerified: user.isVerified,
          kycStatus: user.kycStatus,
          walletBalance: user.walletBalance,
          referralCode: user.referralCode,
          skills: user.skills,
          jobPreferences: user.jobPreferences,
          availability: user.availability,
          experience: user.experience,
          education: user.education,
          location: user.location,
          profileCompletion: user.profileCompletion,
          lastActive: user.lastActive,
          createdAt: user.createdAt
        }
      }
    });

  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const {
      name,
      email,
      language,
      skills,
      jobPreferences,
      availability,
      experience,
      education,
      location,
      voiceLanguage,
      voiceEnabled,
      notificationPreferences
    } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update fields if provided
    if (name) user.name = name;
    if (email) user.email = email;
    if (language) user.language = language;
    if (skills) user.skills = skills;
    if (jobPreferences) user.jobPreferences = jobPreferences;
    if (availability) user.availability = availability;
    if (experience) user.experience = experience;
    if (education) user.education = education;
    if (location) user.location = location;
    if (voiceLanguage) user.voiceLanguage = voiceLanguage;
    if (voiceEnabled !== undefined) user.voiceEnabled = voiceEnabled;
    if (notificationPreferences) user.notificationPreferences = notificationPreferences;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          phoneNumber: user.phoneNumber,
          email: user.email,
          language: user.language,
          skills: user.skills,
          jobPreferences: user.jobPreferences,
          availability: user.availability,
          experience: user.experience,
          education: user.education,
          location: user.location,
          voiceLanguage: user.voiceLanguage,
          voiceEnabled: user.voiceEnabled,
          notificationPreferences: user.notificationPreferences,
          profileCompletion: user.profileCompletion
        }
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Logout user
const logout = async (req, res) => {
  try {
    // In a real implementation, you might want to invalidate the token
    // For Firebase, tokens are stateless, so we just return success
    
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });

  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to logout',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Delete user account
const deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // In a real implementation, you would also delete related data
    // (applications, transactions, grievances, etc.)
    
    await User.findByIdAndDelete(req.user._id);

    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete account',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Google Sign-In
const googleSignIn = async (req, res) => {
  try {
    const { idToken, name, email, photoUrl } = req.body;

    if (!idToken) {
      return res.status(400).json({ 
        success: false, 
        message: 'Google ID token is required' 
      });
    }

    // Verify the Google ID token using Firebase Admin SDK
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const uid = decodedToken.uid;
    const userEmail = decodedToken.email || email;
    const userName = decodedToken.name || name;
    const userPhotoUrl = decodedToken.picture || photoUrl;

    if (!userEmail) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email not found in Google token' 
      });
    }

    // Find or create user in database
    let user = await User.findOne({ email: userEmail });

    if (!user) {
      // Create new user if not found
      user = new User({
        email: userEmail,
        name: userName || 'Google User',
        googleId: uid,
        photoUrl: userPhotoUrl,
        isVerified: true,
        profileCompletion: 25 // Initial completion for Google users
      });
      await user.save();

      // Send welcome email
      if (user.email) {
        await sendWelcomeEmail(user);
      }
    } else {
      // Update existing user's Google ID and photo URL
      if (!user.googleId) user.googleId = uid;
      if (!user.photoUrl) user.photoUrl = userPhotoUrl;
      user.isVerified = true;
      await user.save();
    }

    // Generate Firebase custom token
    const customToken = await admin.auth().createCustomToken(user._id.toString(), {
      email: user.email,
      name: user.name
    });

    res.status(200).json({
      success: true,
      message: 'Google Sign-In successful',
      data: {
        user: {
          _id: user._id,
          name: user.name,
          phoneNumber: user.phoneNumber,
          email: user.email,
          language: user.language,
          isVerified: user.isVerified,
          kycStatus: user.kycStatus,
          walletBalance: user.walletBalance,
          referralCode: user.referralCode,
          skills: user.skills,
          jobPreferences: user.jobPreferences,
          availability: user.availability,
          profileCompletion: user.profileCompletion,
          googleId: user.googleId,
          photoUrl: user.photoUrl
        },
        tokens: {
          accessToken: customToken,
          refreshToken: customToken
        }
      }
    });

  } catch (error) {
    console.error('Google Sign-In error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to sign in with Google',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

module.exports = {
  sendOTP,
  verifyOTP,
  googleSignIn,
  getCurrentUser,
  updateProfile,
  logout,
  deleteAccount
}; 
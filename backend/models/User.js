const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Info
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  phoneNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    sparse: true
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true
  },
  photoUrl: {
    type: String,
    trim: true
  },
  language: {
    type: String,
    default: 'en',
    enum: ['en', 'hi', 'ta', 'te', 'bn', 'mr', 'gu', 'kn', 'ml', 'pa']
  },

  // Profile Details
  skills: [{
    type: String,
    trim: true
  }],
  jobPreferences: {
    type: [String],
    default: []
  },
  availability: {
    type: String,
    enum: ['full-time', 'part-time', 'flexible', 'weekends'],
    default: 'flexible'
  },
  experience: {
    type: String,
    enum: ['beginner', 'intermediate', 'experienced', 'expert'],
    default: 'beginner'
  },
  education: {
    type: String,
    enum: ['none', 'primary', 'secondary', 'higher-secondary', 'graduate', 'post-graduate'],
    default: 'none'
  },
  location: {
    address: String,
    city: String,
    state: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },

  // Verification & Security
  isVerified: {
    type: Boolean,
    default: false
  },
  kycStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  kycDocuments: [{
    type: {
      type: String,
      enum: ['aadhaar', 'pan', 'driving-license', 'passport']
    },
    documentUrl: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    verifiedAt: Date,
    verificationNotes: String
  }],

  // Wallet & Payments
  walletBalance: {
    type: Number,
    default: 0,
    min: 0
  },
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    accountHolderName: String,
    bankName: String
  },

  // Referral System
  referralCode: {
    type: String,
    unique: true,
    sparse: true
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  referralEarnings: {
    type: Number,
    default: 0
  },

  // App Settings
  notificationPreferences: {
    email: {
      type: Boolean,
      default: true
    },
    sms: {
      type: Boolean,
      default: true
    },
    push: {
      type: Boolean,
      default: true
    }
  },

  // Voice Settings
  voiceLanguage: {
    type: String,
    default: 'en-IN'
  },
  voiceEnabled: {
    type: Boolean,
    default: true
  },

  // Timestamps
  lastActive: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for better query performance
userSchema.index({ phoneNumber: 1 });
userSchema.index({ email: 1 });
userSchema.index({ referralCode: 1 });
userSchema.index({ skills: 1 });
userSchema.index({ 'location.coordinates': '2dsphere' });
userSchema.index({ kycStatus: 1 });
userSchema.index({ isVerified: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return this.name;
});

// Virtual for profile completion percentage
userSchema.virtual('profileCompletion').get(function() {
  let completed = 0;
  let total = 0;

  // Basic info
  total += 3;
  if (this.name) completed++;
  if (this.phoneNumber) completed++;
  if (this.email) completed++;

  // Profile details
  total += 4;
  if (this.skills && this.skills.length > 0) completed++;
  if (this.jobPreferences && this.jobPreferences.length > 0) completed++;
  if (this.location && this.location.city) completed++;
  if (this.experience) completed++;

  // KYC
  total += 1;
  if (this.kycStatus === 'approved') completed++;

  return Math.round((completed / total) * 100);
});

// Pre-save middleware to generate referral code
userSchema.pre('save', function(next) {
  if (!this.referralCode) {
    this.referralCode = generateReferralCode();
  }
  next();
});

// Method to update last active
userSchema.methods.updateLastActive = function() {
  this.lastActive = new Date();
  return this.save();
};

// Method to add to wallet
userSchema.methods.addToWallet = function(amount) {
  this.walletBalance += amount;
  return this.save();
};

// Method to deduct from wallet
userSchema.methods.deductFromWallet = function(amount) {
  if (this.walletBalance >= amount) {
    this.walletBalance -= amount;
    return this.save();
  }
  throw new Error('Insufficient wallet balance');
};

// Static method to find by phone number
userSchema.statics.findByPhone = function(phoneNumber) {
  return this.findOne({ phoneNumber });
};

// Static method to find by referral code
userSchema.statics.findByReferralCode = function(referralCode) {
  return this.findOne({ referralCode });
};

// Helper function to generate referral code
function generateReferralCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'FP';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

module.exports = mongoose.model('User', userSchema); 
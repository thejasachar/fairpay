const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  // Basic Job Info
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  company: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  requirements: [{
    type: String,
    trim: true
  }],
  benefits: [{
    type: String,
    trim: true
  }],

  // Job Details
  jobType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'temporary', 'freelance'],
    required: true
  },
  skills: [{
    type: String,
    trim: true
  }],
  experience: {
    type: String,
    enum: ['beginner', 'intermediate', 'experienced', 'expert'],
    default: 'beginner'
  },

  // Location
  location: {
    address: String,
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },

  // Compensation
  salary: {
    min: {
      type: Number,
      required: true,
      min: 0
    },
    max: {
      type: Number,
      required: true,
      min: 0
    },
    currency: {
      type: String,
      default: 'INR'
    },
    period: {
      type: String,
      enum: ['hourly', 'daily', 'weekly', 'monthly'],
      default: 'daily'
    }
  },

  // Contact Information
  contactInfo: {
    name: String,
    phone: String,
    email: String
  },

  // Voice Features
  isVoiceEnabled: {
    type: Boolean,
    default: false
  },
  voiceDescription: {
    type: String,
    maxlength: 1000
  },
  voiceFileUrl: String,

  // Status & Visibility
  status: {
    type: String,
    enum: ['active', 'inactive', 'expired', 'filled', 'cancelled'],
    default: 'active'
  },
  isUrgent: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },

  // Metadata
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  applications: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  }],
  views: {
    type: Number,
    default: 0
  },
  applicationsCount: {
    type: Number,
    default: 0
  },

  // Timestamps
  postedDate: {
    type: Date,
    default: Date.now
  },
  expiryDate: {
    type: Date,
    required: true,
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Expiry date must be in the future'
    }
  }
}, {
  timestamps: true
});

// Indexes for better query performance
jobSchema.index({ status: 1 });
jobSchema.index({ skills: 1 });
jobSchema.index({ location: 1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ 'salary.min': 1, 'salary.max': 1 });
jobSchema.index({ postedDate: -1 });
jobSchema.index({ expiryDate: 1 });
jobSchema.index({ 'location.coordinates': '2dsphere' });
jobSchema.index({ postedBy: 1 });
jobSchema.index({ isUrgent: 1 });
jobSchema.index({ isFeatured: 1 });

// Virtual for application count
jobSchema.virtual('applicationCount').get(function() {
  return this.applications ? this.applications.length : 0;
});

// Virtual for days until expiry
jobSchema.virtual('daysUntilExpiry').get(function() {
  const now = new Date();
  const expiry = new Date(this.expiryDate);
  const diffTime = expiry.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for salary range display
jobSchema.virtual('salaryDisplay').get(function() {
  if (this.salary.min === this.salary.max) {
    return `₹${this.salary.min.toLocaleString()}`;
  }
  return `₹${this.salary.min.toLocaleString()} - ₹${this.salary.max.toLocaleString()}`;
});

// Virtual for location display
jobSchema.virtual('locationDisplay').get(function() {
  if (this.location.city && this.location.state) {
    return `${this.location.city}, ${this.location.state}`;
  }
  return this.location.city || this.location.address || 'Location not specified';
});

// Pre-save middleware to set expiry date if not provided
jobSchema.pre('save', function(next) {
  if (!this.expiryDate) {
    this.expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now
  }
  next();
});

// Method to check if job is active
jobSchema.methods.isActive = function() {
  return this.status === 'active' && new Date() < this.expiryDate;
};

// Method to calculate distance from coordinates
jobSchema.methods.calculateDistance = function(lat, lng) {
  if (!this.location.coordinates) return null;
  
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat - this.location.coordinates.latitude) * Math.PI / 180;
  const dLng = (lng - this.location.coordinates.longitude) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(this.location.coordinates.latitude * Math.PI / 180) * Math.cos(lat * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

// Method to increment views
jobSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to add application
jobSchema.methods.addApplication = function(applicationId) {
  this.applications.push(applicationId);
  this.applicationsCount += 1;
  return this.save();
};

// Static method to find active jobs
jobSchema.statics.findActive = function() {
  return this.find({
    status: 'active',
    expiryDate: { $gt: new Date() }
  });
};

// Static method to find jobs by location
jobSchema.statics.findByLocation = function(city, state) {
  const query = {};
  if (city) query['location.city'] = new RegExp(city, 'i');
  if (state) query['location.state'] = new RegExp(state, 'i');
  
  return this.find({
    ...query,
    status: 'active',
    expiryDate: { $gt: new Date() }
  });
};

// Static method to find jobs by skills
jobSchema.statics.findBySkills = function(skills) {
  return this.find({
    skills: { $in: skills },
    status: 'active',
    expiryDate: { $gt: new Date() }
  });
};

module.exports = mongoose.model('Job', jobSchema); 
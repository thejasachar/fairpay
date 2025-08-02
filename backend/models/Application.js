const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  // Basic Info
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },

  // Application Details
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'shortlisted', 'interviewed', 'accepted', 'rejected', 'withdrawn'],
    default: 'pending'
  },
  coverLetter: {
    type: String,
    maxlength: 2000
  },

  // Voice Application
  voiceNote: {
    url: String,
    duration: Number, // in seconds
    transcription: String,
    uploadedAt: Date
  },

  // Application Metadata
  appliedAt: {
    type: Date,
    default: Date.now
  },
  reviewedAt: Date,
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewNotes: String,

  // Interview Details
  interview: {
    scheduledAt: Date,
    location: String,
    type: {
      type: String,
      enum: ['phone', 'video', 'in-person'],
      default: 'phone'
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled', 'no-show'],
      default: 'scheduled'
    },
    notes: String
  },

  // Communication History
  communications: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'call', 'in-app'],
      required: true
    },
    message: String,
    sentAt: {
      type: Date,
      default: Date.now
    },
    sentBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    isRead: {
      type: Boolean,
      default: false
    }
  }],

  // Withdrawal
  withdrawnAt: Date,
  withdrawalReason: String
}, {
  timestamps: true
});

// Indexes for better query performance
applicationSchema.index({ userId: 1 });
applicationSchema.index({ jobId: 1 });
applicationSchema.index({ status: 1 });
applicationSchema.index({ appliedAt: -1 });
applicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });

// Virtual for application age
applicationSchema.virtual('ageInDays').get(function() {
  const now = new Date();
  const applied = new Date(this.appliedAt);
  const diffTime = now.getTime() - applied.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for is recent
applicationSchema.virtual('isRecent').get(function() {
  return this.ageInDays <= 7;
});

// Pre-save middleware to update job application count
applicationSchema.pre('save', async function(next) {
  if (this.isNew) {
    const Job = mongoose.model('Job');
    await Job.findByIdAndUpdate(this.jobId, { $inc: { applicationsCount: 1 } });
  }
  next();
});

// Method to update status
applicationSchema.methods.updateStatus = function(newStatus, notes = '') {
  this.status = newStatus;
  if (newStatus === 'reviewed') {
    this.reviewedAt = new Date();
  }
  if (notes) {
    this.reviewNotes = notes;
  }
  return this.save();
};

// Method to schedule interview
applicationSchema.methods.scheduleInterview = function(interviewData) {
  this.interview = {
    ...this.interview,
    ...interviewData,
    status: 'scheduled'
  };
  return this.save();
};

// Method to add communication
applicationSchema.methods.addCommunication = function(communication) {
  this.communications.push(communication);
  return this.save();
};

// Method to withdraw application
applicationSchema.methods.withdraw = function(reason = '') {
  this.status = 'withdrawn';
  this.withdrawnAt = new Date();
  this.withdrawalReason = reason;
  return this.save();
};

// Static method to find by user
applicationSchema.statics.findByUser = function(userId) {
  return this.find({ userId }).populate('jobId');
};

// Static method to find by job
applicationSchema.statics.findByJob = function(jobId) {
  return this.find({ jobId }).populate('userId');
};

// Static method to find pending applications
applicationSchema.statics.findPending = function() {
  return this.find({ status: 'pending' });
};

module.exports = mongoose.model('Application', applicationSchema); 
const mongoose = require('mongoose');

const grievanceSchema = new mongoose.Schema({
  // Basic Info
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },

  // Category & Priority
  category: {
    type: String,
    enum: ['payment', 'job', 'safety', 'harassment', 'technical', 'other'],
    required: true
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },

  // Status
  status: {
    type: String,
    enum: ['open', 'in-progress', 'resolved', 'closed', 'escalated'],
    default: 'open'
  },

  // Voice Recording
  voiceNote: {
    url: String,
    duration: Number, // in seconds
    transcription: String,
    uploadedAt: Date
  },

  // Attachments
  attachments: [{
    type: {
      type: String,
      enum: ['image', 'document', 'audio', 'video']
    },
    url: String,
    filename: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Related Entities
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job'
  },
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  },
  transactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction'
  },

  // Resolution
  resolvedAt: Date,
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolution: String,
  resolutionNotes: String,

  // Escalation
  escalatedAt: Date,
  escalatedTo: String,
  escalationReason: String,

  // Communication History
  communications: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'call', 'in-app', 'system'],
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

  // Metadata
  tags: [String],
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  estimatedResolutionTime: Date
}, {
  timestamps: true
});

// Indexes for better query performance
grievanceSchema.index({ userId: 1 });
grievanceSchema.index({ status: 1 });
grievanceSchema.index({ category: 1 });
grievanceSchema.index({ priority: 1 });
grievanceSchema.index({ createdAt: -1 });
grievanceSchema.index({ assignedTo: 1 });

// Virtual for grievance age
grievanceSchema.virtual('ageInDays').get(function() {
  const now = new Date();
  const created = new Date(this.createdAt);
  const diffTime = now.getTime() - created.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for is urgent
grievanceSchema.virtual('isUrgent').get(function() {
  return this.priority === 'urgent' || this.ageInDays > 7;
});

// Virtual for resolution time
grievanceSchema.virtual('resolutionTime').get(function() {
  if (!this.resolvedAt) return null;
  const created = new Date(this.createdAt);
  const resolved = new Date(this.resolvedAt);
  const diffTime = resolved.getTime() - created.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Method to update status
grievanceSchema.methods.updateStatus = function(newStatus, notes = '') {
  this.status = newStatus;
  if (newStatus === 'resolved') {
    this.resolvedAt = new Date();
  }
  if (notes) {
    this.resolutionNotes = notes;
  }
  return this.save();
};

// Method to add communication
grievanceSchema.methods.addCommunication = function(communication) {
  this.communications.push(communication);
  return this.save();
};

// Method to escalate
grievanceSchema.methods.escalate = function(reason, escalatedTo) {
  this.status = 'escalated';
  this.escalatedAt = new Date();
  this.escalationReason = reason;
  this.escalatedTo = escalatedTo;
  return this.save();
};

// Method to assign
grievanceSchema.methods.assign = function(userId) {
  this.assignedTo = userId;
  return this.save();
};

// Static method to find by user
grievanceSchema.statics.findByUser = function(userId) {
  return this.find({ userId }).populate('jobId applicationId transactionId');
};

// Static method to find open grievances
grievanceSchema.statics.findOpen = function() {
  return this.find({ status: { $in: ['open', 'in-progress'] } });
};

// Static method to find urgent grievances
grievanceSchema.statics.findUrgent = function() {
  return this.find({
    $or: [
      { priority: 'urgent' },
      { createdAt: { $lt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }
    ]
  });
};

// Static method to get grievance statistics
grievanceSchema.statics.getStatistics = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgAge: { $avg: { $subtract: [new Date(), '$createdAt'] } }
      }
    }
  ]);
};

module.exports = mongoose.model('Grievance', grievanceSchema); 
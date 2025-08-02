const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  // Basic Info
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['earning', 'withdrawal', 'referral', 'bonus', 'refund', 'fee'],
    required: true
  },

  // Amount Details
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'INR'
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
  },

  // Status
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },

  // Reference Information
  referenceId: {
    type: String,
    unique: true,
    sparse: true
  },
  externalReference: String, // For payment gateway references

  // Related Entities
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job'
  },
  applicationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  },
  relatedTransactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction'
  },

  // Payment Method
  paymentMethod: {
    type: String,
    enum: ['bank-transfer', 'upi', 'razorpay', 'cash', 'wallet'],
    default: 'wallet'
  },

  // Bank Details (for withdrawals)
  bankDetails: {
    accountNumber: String,
    ifscCode: String,
    accountHolderName: String,
    bankName: String
  },

  // Processing Details
  processedAt: Date,
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  processingNotes: String,

  // Failure Details
  failureReason: String,
  retryCount: {
    type: Number,
    default: 0
  },

  // Metadata
  metadata: {
    type: Map,
    of: String
  }
}, {
  timestamps: true
});

// Indexes for better query performance
transactionSchema.index({ userId: 1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ createdAt: -1 });
transactionSchema.index({ referenceId: 1 });
transactionSchema.index({ externalReference: 1 });

// Virtual for formatted amount
transactionSchema.virtual('formattedAmount').get(function() {
  return `₹${this.amount.toLocaleString()}`;
});

// Virtual for transaction age
transactionSchema.virtual('ageInHours').get(function() {
  const now = new Date();
  const created = new Date(this.createdAt);
  const diffTime = now.getTime() - created.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60));
});

// Pre-save middleware to generate reference ID
transactionSchema.pre('save', async function(next) {
  if (!this.referenceId) {
    this.referenceId = await generateReferenceId();
  }
  next();
});

// Method to mark as completed
transactionSchema.methods.markCompleted = async function() {
  this.status = 'completed';
  this.processedAt = new Date();
  return await this.save();
};

// Method to mark as failed
transactionSchema.methods.markFailed = async function(reason = '') {
  this.status = 'failed';
  this.failureReason = reason;
  return await this.save();
};

// Method to retry
transactionSchema.methods.retry = async function() {
  this.retryCount += 1;
  this.status = 'pending';
  return await this.save();
};

// Static method to get user's total earnings
transactionSchema.statics.getUserEarnings = function(userId) {
  return this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), type: { $in: ['earning', 'referral', 'bonus'] }, status: 'completed' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
};

// Static method to get user's pending withdrawals
transactionSchema.statics.getPendingWithdrawals = function(userId) {
  return this.find({
    userId,
    type: 'withdrawal',
    status: 'pending'
  }).sort({ createdAt: -1 });
};

// Static method to get user's transaction history
transactionSchema.statics.getUserHistory = function(userId, page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  return this.find({ userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('userId', 'name phoneNumber');
};

// Static method to get total earnings by type
transactionSchema.statics.getEarningsByType = function(userId) {
  return this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId), status: 'completed' } },
    { $group: { _id: '$type', total: { $sum: '$amount' } } }
  ]);
};

// Static method to get monthly earnings
transactionSchema.statics.getMonthlyEarnings = function(userId, year, month) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0);
  
  return this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        type: { $in: ['earning', 'referral', 'bonus'] },
        status: 'completed',
        createdAt: { $gte: startDate, $lte: endDate }
      }
    },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ]);
};

// Helper function to generate unique reference ID
async function generateReferenceId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let refId;
  let isUnique = false;
  
  while (!isUnique) {
    refId = 'TXN';
    for (let i = 0; i < 12; i++) {
      refId += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    const existingTransaction = await mongoose.model('Transaction').findOne({ referenceId: refId });
    if (!existingTransaction) {
      isUnique = true;
    }
  }
  
  return refId;
}

module.exports = mongoose.model('Transaction', transactionSchema); 
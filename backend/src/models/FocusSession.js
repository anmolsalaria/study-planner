/**
 * FocusSession Model
 * Represents a timed focus/study session for a user
 */

const mongoose = require('mongoose');

const focusSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [100, 'Subject cannot exceed 100 characters'],
    },
    duration: {
      type: Number,
      default: 0, // Duration in minutes, set when session ends
      min: [0, 'Duration cannot be negative'],
    },
    date: {
      type: Date,
      default: Date.now,
    },
    startTime: {
      type: Date,
      default: Date.now,
    },
    endTime: {
      type: Date,
      default: null,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for user + date queries (for history)
focusSessionSchema.index({ userId: 1, date: -1 });

// Index for finding active sessions
focusSessionSchema.index({ userId: 1, completed: 1 });

/**
 * Virtual for formatted duration (hours and minutes)
 */
focusSessionSchema.virtual('formattedDuration').get(function () {
  if (!this.duration) return '0 minutes';
  
  const hours = Math.floor(this.duration / 60);
  const minutes = this.duration % 60;
  
  if (hours === 0) return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
  if (minutes === 0) return `${hours} hour${hours !== 1 ? 's' : ''}`;
  
  return `${hours} hour${hours !== 1 ? 's' : ''} ${minutes} minute${minutes !== 1 ? 's' : ''}`;
});

/**
 * Calculate duration in minutes between start and end time
 */
focusSessionSchema.methods.calculateDuration = function () {
  if (!this.startTime || !this.endTime) return 0;
  
  const diffMs = this.endTime - this.startTime;
  return Math.round(diffMs / (1000 * 60)); // Convert to minutes
};

/**
 * Static method to get user's active (uncompleted) session
 */
focusSessionSchema.statics.findActiveSession = function (userId) {
  return this.findOne({ userId, completed: false }).sort({ startTime: -1 });
};

/**
 * Static method to get user's session statistics
 */
focusSessionSchema.statics.getStats = async function (userId, startDate, endDate) {
  const match = { userId: new mongoose.Types.ObjectId(userId), completed: true };
  
  if (startDate || endDate) {
    match.date = {};
    if (startDate) match.date.$gte = new Date(startDate);
    if (endDate) match.date.$lte = new Date(endDate);
  }
  
  const stats = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalSessions: { $sum: 1 },
        totalMinutes: { $sum: '$duration' },
        averageDuration: { $avg: '$duration' },
        subjects: { $addToSet: '$subject' },
      },
    },
  ]);
  
  return stats[0] || { totalSessions: 0, totalMinutes: 0, averageDuration: 0, subjects: [] };
};

const FocusSession = mongoose.model('FocusSession', focusSessionSchema);

module.exports = FocusSession;

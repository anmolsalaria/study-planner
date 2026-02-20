/**
 * StudyPlan Model
 * Represents a user's study plan for a specific subject
 */

const mongoose = require('mongoose');

const studyPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      index: true, // Index for faster user-specific queries
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      minlength: [1, 'Subject cannot be empty'],
      maxlength: [100, 'Subject cannot exceed 100 characters'],
    },
    dailyTargetHours: {
      type: Number,
      required: [true, 'Daily target hours is required'],
      min: [0.5, 'Daily target must be at least 0.5 hours'],
      max: [16, 'Daily target cannot exceed 16 hours'],
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: 'Priority must be low, medium, or high',
      },
      default: 'medium',
    },
    deadline: {
      type: Date,
      validate: {
        validator: function (value) {
          // Deadline must be in the future (if provided)
          return !value || value > new Date();
        },
        message: 'Deadline must be in the future',
      },
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Compound index for user + subject queries
studyPlanSchema.index({ userId: 1, subject: 1 });

// Compound index for user + priority queries
studyPlanSchema.index({ userId: 1, priority: 1 });

/**
 * Virtual for days remaining until deadline
 */
studyPlanSchema.virtual('daysRemaining').get(function () {
  if (!this.deadline) return null;
  
  const now = new Date();
  const deadline = new Date(this.deadline);
  const diffTime = deadline - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays > 0 ? diffDays : 0;
});

/**
 * Virtual for total hours needed (estimated)
 */
studyPlanSchema.virtual('totalHoursNeeded').get(function () {
  if (!this.deadline || !this.dailyTargetHours) return null;
  
  const daysRemaining = this.daysRemaining;
  return daysRemaining * this.dailyTargetHours;
});

const StudyPlan = mongoose.model('StudyPlan', studyPlanSchema);

module.exports = StudyPlan;

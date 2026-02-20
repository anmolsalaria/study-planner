/**
 * Streak Model
 * Tracks user's study streak for consecutive days of studying
 */

const mongoose = require('mongoose');

const streakSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
      unique: true, // One streak record per user
      index: true,
    },
    currentStreak: {
      type: Number,
      default: 0,
      min: [0, 'Streak cannot be negative'],
    },
    longestStreak: {
      type: Number,
      default: 0,
      min: [0, 'Longest streak cannot be negative'],
    },
    lastActiveDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/**
 * Virtual to check if streak is currently active
 * A streak is active if the user studied today or yesterday
 */
streakSchema.virtual('isActive').get(function () {
  if (!this.lastActiveDate) return false;
  
  const now = new Date();
  const lastActive = new Date(this.lastActiveDate);
  
  // Reset time to midnight for comparison
  now.setHours(0, 0, 0, 0);
  lastActive.setHours(0, 0, 0, 0);
  
  const diffTime = now - lastActive;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  // Streak is active if studied today (0 days) or yesterday (1 day)
  return diffDays <= 1;
});

/**
 * Virtual for streak status message
 */
streakSchema.virtual('statusMessage').get(function () {
  if (this.currentStreak === 0) {
    return 'Start your streak by completing a focus session!';
  }
  
  if (this.isActive) {
    if (this.currentStreak === 1) {
      return 'Great start! Keep it going tomorrow!';
    }
    if (this.currentStreak < 7) {
      return `${this.currentStreak} day streak! You're building momentum!`;
    }
    if (this.currentStreak < 30) {
      return `${this.currentStreak} day streak! You're on fire! 🔥`;
    }
    return `${this.currentStreak} day streak! Incredible dedication! 🏆`;
  }
  
  return 'Your streak has ended. Start a new one today!';
});

/**
 * Static method to initialize or get streak for a user
 */
streakSchema.statics.getOrCreate = async function (userId) {
  let streak = await this.findOne({ userId });
  
  if (!streak) {
    streak = await this.create({
      userId,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
    });
  }
  
  return streak;
};

const Streak = mongoose.model('Streak', streakSchema);

module.exports = Streak;

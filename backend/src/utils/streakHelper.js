/**
 * Streak Helper Utilities
 * Handles streak calculation and updates for focus sessions
 */

const Streak = require('../models/Streak');

/**
 * Check if two dates are on consecutive days
 * @param {Date} date1 - First date
 * @param {Date} date2 - Second date
 * @returns {Boolean} - True if dates are consecutive
 */
const areConsecutiveDays = (date1, date2) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  
  // Reset time to midnight for accurate day comparison
  d1.setHours(0, 0, 0, 0);
  d2.setHours(0, 0, 0, 0);
  
  // Calculate difference in days
  const diffTime = Math.abs(d2 - d1);
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays === 1;
};

/**
 * Check if two dates are on the same day
 * @param {Date} date1 - First date
 * @param {Date} date2 - Second date
 * @returns {Boolean} - True if dates are the same day
 */
const isSameDay = (date1, date2) => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
};

/**
 * Update user streak when a focus session completes
 * Logic:
 * - If user studies on same day: no change to streak
 * - If user studies on consecutive day: increment streak
 * - If user missed a day: reset streak to 1
 * - Always update longest streak if current exceeds it
 * 
 * @param {String} userId - User's ObjectId
 * @returns {Object} - Updated streak document
 */
const updateStreak = async (userId) => {
  try {
    const today = new Date();
    
    // Find or create streak record for user
    let streak = await Streak.findOne({ userId });
    
    if (!streak) {
      // First time user - create new streak record
      streak = await Streak.create({
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: today,
      });
      return streak;
    }
    
    const lastActive = streak.lastActiveDate;
    
    // Case 1: Already studied today - no change needed
    if (isSameDay(lastActive, today)) {
      return streak;
    }
    
    // Case 2: Consecutive day - increment streak
    if (areConsecutiveDays(lastActive, today)) {
      streak.currentStreak += 1;
    } else {
      // Case 3: Missed a day - reset streak
      streak.currentStreak = 1;
    }
    
    // Update longest streak if current exceeds it
    if (streak.currentStreak > streak.longestStreak) {
      streak.longestStreak = streak.currentStreak;
    }
    
    // Update last active date
    streak.lastActiveDate = today;
    
    await streak.save();
    return streak;
  } catch (error) {
    console.error('Error updating streak:', error.message);
    throw error;
  }
};

/**
 * Get user's current streak information
 * @param {String} userId - User's ObjectId
 * @returns {Object} - Streak information
 */
const getStreakInfo = async (userId) => {
  try {
    const streak = await Streak.findOne({ userId });
    
    if (!streak) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: null,
      };
    }
    
    // Check if streak is still active (studied today or yesterday)
    const today = new Date();
    const lastActive = streak.lastActiveDate;
    
    if (!isSameDay(lastActive, today) && !areConsecutiveDays(lastActive, today)) {
      // Streak is broken but not yet updated
      return {
        currentStreak: 0, // Would be reset on next session
        longestStreak: streak.longestStreak,
        lastActiveDate: streak.lastActiveDate,
        streakBroken: true,
      };
    }
    
    return {
      currentStreak: streak.currentStreak,
      longestStreak: streak.longestStreak,
      lastActiveDate: streak.lastActiveDate,
      streakBroken: false,
    };
  } catch (error) {
    console.error('Error getting streak info:', error.message);
    throw error;
  }
};

module.exports = {
  updateStreak,
  getStreakInfo,
  areConsecutiveDays,
  isSameDay,
};

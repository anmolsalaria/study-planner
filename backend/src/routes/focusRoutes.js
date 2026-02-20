/**
 * Focus Session Routes
 * Endpoints for managing focus/study sessions
 */

const express = require('express');
const router = express.Router();
const {
  startSession,
  endSession,
  getHistory,
  getActiveSession,
} = require('../controllers/focusController');
const { protect } = require('../middlewares/authMiddleware');

// All routes are protected
router.use(protect);

/**
 * @route   POST /api/focus/start
 * @desc    Start a new focus session
 * @access  Private
 */
router.post('/start', startSession);

/**
 * @route   POST /api/focus/end
 * @desc    End an active focus session
 * @access  Private
 */
router.post('/end', endSession);

/**
 * @route   GET /api/focus/history
 * @desc    Get focus session history
 * @access  Private
 */
router.get('/history', getHistory);

/**
 * @route   GET /api/focus/active
 * @desc    Get current active session
 * @access  Private
 */
router.get('/active', getActiveSession);

module.exports = router;

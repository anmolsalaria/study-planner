/**
 * Focus Session Controller
 * Handles focus session start, end, and history
 */

const FocusSession = require('../models/FocusSession');
const { updateStreak, getStreakInfo } = require('../utils/streakHelper');
const { asyncHandler } = require('../middlewares/errorMiddleware');

/**
 * @desc    Start a new focus session
 * @route   POST /api/focus/start
 * @access  Private
 */
const startSession = asyncHandler(async (req, res) => {
  const { subject, notes } = req.body;

  // Validate required fields
  if (!subject) {
    res.status(400);
    throw new Error('Please provide a subject for the focus session');
  }

  // Check if user has an active session
  const activeSession = await FocusSession.findActiveSession(req.user._id);
  
  if (activeSession) {
    res.status(400);
    throw new Error(
      `You already have an active session for "${activeSession.subject}". Please end it before starting a new one.`
    );
  }

  // Create new focus session
  const session = await FocusSession.create({
    userId: req.user._id,
    subject,
    notes: notes || '',
    startTime: new Date(),
    completed: false,
  });

  res.status(201).json({
    success: true,
    message: 'Focus session started. Stay focused! 🎯',
    data: {
      sessionId: session._id,
      subject: session.subject,
      startTime: session.startTime,
      notes: session.notes,
    },
  });
});

/**
 * @desc    End an active focus session
 * @route   POST /api/focus/end
 * @access  Private
 */
const endSession = asyncHandler(async (req, res) => {
  const { sessionId, notes } = req.body;

  let session;

  // If sessionId provided, use it; otherwise find active session
  if (sessionId) {
    session = await FocusSession.findById(sessionId);
    
    if (!session) {
      res.status(404);
      throw new Error('Session not found');
    }

    // Ensure user owns this session
    if (session.userId.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to end this session');
    }

    if (session.completed) {
      res.status(400);
      throw new Error('This session has already been completed');
    }
  } else {
    // Find user's active session
    session = await FocusSession.findActiveSession(req.user._id);
    
    if (!session) {
      res.status(404);
      throw new Error('No active focus session found');
    }
  }

  // Calculate duration
  const endTime = new Date();
  session.endTime = endTime;
  session.duration = session.calculateDuration();
  session.completed = true;
  
  // Update notes if provided
  if (notes) {
    session.notes = notes;
  }

  await session.save();

  // Update streak on session completion
  const streak = await updateStreak(req.user._id);

  res.status(200).json({
    success: true,
    message: `Great job! You focused for ${session.formattedDuration}! 🎉`,
    data: {
      session: {
        id: session._id,
        subject: session.subject,
        duration: session.duration,
        formattedDuration: session.formattedDuration,
        startTime: session.startTime,
        endTime: session.endTime,
        notes: session.notes,
      },
      streak: {
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
      },
    },
  });
});

/**
 * @desc    Get focus session history
 * @route   GET /api/focus/history
 * @access  Private
 */
const getHistory = asyncHandler(async (req, res) => {
  // Build query
  const query = { userId: req.user._id };

  // Filter by completed status if provided
  if (req.query.completed !== undefined) {
    query.completed = req.query.completed === 'true';
  }

  // Filter by subject
  if (req.query.subject) {
    query.subject = { $regex: req.query.subject, $options: 'i' };
  }

  // Filter by date range
  if (req.query.startDate || req.query.endDate) {
    query.date = {};
    if (req.query.startDate) {
      query.date.$gte = new Date(req.query.startDate);
    }
    if (req.query.endDate) {
      query.date.$lte = new Date(req.query.endDate);
    }
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  // Execute query
  const sessions = await FocusSession.find(query)
    .sort({ date: -1 })
    .skip(skip)
    .limit(limit);

  // Get total count
  const total = await FocusSession.countDocuments(query);

  // Get statistics
  const stats = await FocusSession.getStats(req.user._id);

  // Get streak info
  const streakInfo = await getStreakInfo(req.user._id);

  res.status(200).json({
    success: true,
    count: sessions.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    stats: {
      totalSessions: stats.totalSessions,
      totalMinutes: stats.totalMinutes,
      totalHours: Math.round((stats.totalMinutes / 60) * 10) / 10,
      averageDuration: Math.round(stats.averageDuration) || 0,
      uniqueSubjects: stats.subjects.length,
    },
    streak: streakInfo,
    data: sessions,
  });
});

/**
 * @desc    Get current active session
 * @route   GET /api/focus/active
 * @access  Private
 */
const getActiveSession = asyncHandler(async (req, res) => {
  const session = await FocusSession.findActiveSession(req.user._id);

  if (!session) {
    return res.status(200).json({
      success: true,
      hasActiveSession: false,
      data: null,
    });
  }

  // Calculate elapsed time
  const now = new Date();
  const elapsedMs = now - session.startTime;
  const elapsedMinutes = Math.round(elapsedMs / (1000 * 60));

  res.status(200).json({
    success: true,
    hasActiveSession: true,
    data: {
      id: session._id,
      subject: session.subject,
      startTime: session.startTime,
      elapsedMinutes,
      notes: session.notes,
    },
  });
});

module.exports = {
  startSession,
  endSession,
  getHistory,
  getActiveSession,
};

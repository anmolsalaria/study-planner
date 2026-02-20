/**
 * Study Plan Controller
 * Handles CRUD operations for study plans
 */

const StudyPlan = require('../models/StudyPlan');
const { asyncHandler } = require('../middlewares/errorMiddleware');

/**
 * @desc    Create a new study plan
 * @route   POST /api/study-plan
 * @access  Private
 */
const createStudyPlan = asyncHandler(async (req, res) => {
  const { subject, dailyTargetHours, priority, deadline } = req.body;

  // Validate required fields
  if (!subject || dailyTargetHours === undefined) {
    res.status(400);
    throw new Error('Please provide subject and daily target hours');
  }

  // Validate daily target hours
  if (dailyTargetHours < 0.5 || dailyTargetHours > 16) {
    res.status(400);
    throw new Error('Daily target hours must be between 0.5 and 16');
  }

  // Validate priority if provided
  if (priority && !['low', 'medium', 'high'].includes(priority)) {
    res.status(400);
    throw new Error('Priority must be low, medium, or high');
  }

  // Validate deadline if provided
  if (deadline && new Date(deadline) <= new Date()) {
    res.status(400);
    throw new Error('Deadline must be in the future');
  }

  // Create study plan
  const studyPlan = await StudyPlan.create({
    userId: req.user._id,
    subject,
    dailyTargetHours,
    priority: priority || 'medium',
    deadline: deadline ? new Date(deadline) : undefined,
  });

  res.status(201).json({
    success: true,
    message: 'Study plan created successfully',
    data: studyPlan,
  });
});

/**
 * @desc    Get all study plans for current user
 * @route   GET /api/study-plan
 * @access  Private
 */
const getStudyPlans = asyncHandler(async (req, res) => {
  // Build query with optional filters
  const query = { userId: req.user._id };

  // Filter by priority if provided
  if (req.query.priority) {
    query.priority = req.query.priority;
  }

  // Filter by subject (partial match)
  if (req.query.subject) {
    query.subject = { $regex: req.query.subject, $options: 'i' };
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  // Sort options
  const sortField = req.query.sortBy || 'createdAt';
  const sortOrder = req.query.order === 'asc' ? 1 : -1;

  // Execute query
  const studyPlans = await StudyPlan.find(query)
    .sort({ [sortField]: sortOrder })
    .skip(skip)
    .limit(limit);

  // Get total count for pagination
  const total = await StudyPlan.countDocuments(query);

  res.status(200).json({
    success: true,
    count: studyPlans.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: studyPlans,
  });
});

/**
 * @desc    Get single study plan by ID
 * @route   GET /api/study-plan/:id
 * @access  Private
 */
const getStudyPlan = asyncHandler(async (req, res) => {
  const studyPlan = await StudyPlan.findById(req.params.id);

  if (!studyPlan) {
    res.status(404);
    throw new Error('Study plan not found');
  }

  // Ensure user owns this study plan
  if (studyPlan.userId.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to access this study plan');
  }

  res.status(200).json({
    success: true,
    data: studyPlan,
  });
});

/**
 * @desc    Update study plan
 * @route   PUT /api/study-plan/:id
 * @access  Private
 */
const updateStudyPlan = asyncHandler(async (req, res) => {
  let studyPlan = await StudyPlan.findById(req.params.id);

  if (!studyPlan) {
    res.status(404);
    throw new Error('Study plan not found');
  }

  // Ensure user owns this study plan
  if (studyPlan.userId.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this study plan');
  }

  // Extract allowed update fields
  const { subject, dailyTargetHours, priority, deadline } = req.body;
  const updates = {};

  // Validate and add fields to update
  if (subject !== undefined) {
    if (!subject.trim()) {
      res.status(400);
      throw new Error('Subject cannot be empty');
    }
    updates.subject = subject;
  }

  if (dailyTargetHours !== undefined) {
    if (dailyTargetHours < 0.5 || dailyTargetHours > 16) {
      res.status(400);
      throw new Error('Daily target hours must be between 0.5 and 16');
    }
    updates.dailyTargetHours = dailyTargetHours;
  }

  if (priority !== undefined) {
    if (!['low', 'medium', 'high'].includes(priority)) {
      res.status(400);
      throw new Error('Priority must be low, medium, or high');
    }
    updates.priority = priority;
  }

  if (deadline !== undefined) {
    if (deadline && new Date(deadline) <= new Date()) {
      res.status(400);
      throw new Error('Deadline must be in the future');
    }
    updates.deadline = deadline ? new Date(deadline) : null;
  }

  // Update study plan
  studyPlan = await StudyPlan.findByIdAndUpdate(
    req.params.id,
    updates,
    { new: true, runValidators: true }
  );

  res.status(200).json({
    success: true,
    message: 'Study plan updated successfully',
    data: studyPlan,
  });
});

/**
 * @desc    Delete study plan
 * @route   DELETE /api/study-plan/:id
 * @access  Private
 */
const deleteStudyPlan = asyncHandler(async (req, res) => {
  const studyPlan = await StudyPlan.findById(req.params.id);

  if (!studyPlan) {
    res.status(404);
    throw new Error('Study plan not found');
  }

  // Ensure user owns this study plan
  if (studyPlan.userId.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to delete this study plan');
  }

  await studyPlan.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Study plan deleted successfully',
    data: { id: req.params.id },
  });
});

module.exports = {
  createStudyPlan,
  getStudyPlans,
  getStudyPlan,
  updateStudyPlan,
  deleteStudyPlan,
};

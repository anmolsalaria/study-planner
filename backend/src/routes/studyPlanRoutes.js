/**
 * Study Plan Routes
 * CRUD endpoints for study plans
 */

const express = require('express');
const router = express.Router();
const {
  createStudyPlan,
  getStudyPlans,
  getStudyPlan,
  updateStudyPlan,
  deleteStudyPlan,
} = require('../controllers/studyPlanController');
const { protect } = require('../middlewares/authMiddleware');

// All routes are protected
router.use(protect);

/**
 * @route   POST /api/study-plan
 * @desc    Create a new study plan
 * @access  Private
 */
router.post('/', createStudyPlan);

/**
 * @route   GET /api/study-plan
 * @desc    Get all study plans for current user
 * @access  Private
 */
router.get('/', getStudyPlans);

/**
 * @route   GET /api/study-plan/:id
 * @desc    Get single study plan by ID
 * @access  Private
 */
router.get('/:id', getStudyPlan);

/**
 * @route   PUT /api/study-plan/:id
 * @desc    Update study plan
 * @access  Private
 */
router.put('/:id', updateStudyPlan);

/**
 * @route   DELETE /api/study-plan/:id
 * @desc    Delete study plan
 * @access  Private
 */
router.delete('/:id', deleteStudyPlan);

module.exports = router;

/**
 * AI Routes
 * Endpoints for AI-powered study plan generation
 */

const express = require('express');
const router = express.Router();
const { generatePlan } = require('../controllers/aiController');
const { protect } = require('../middlewares/authMiddleware');

// All routes are protected
router.use(protect);

/**
 * @route   POST /api/ai/generate-plan
 * @desc    Generate AI-powered study plan
 * @access  Private
 */
router.post('/generate-plan', generatePlan);

module.exports = router;

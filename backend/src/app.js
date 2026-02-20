/**
 * Express Application Configuration
 * Sets up middleware, routes, and error handling
 */

const express = require('express');
const cors = require('cors');

// Import route handlers
const authRoutes = require('./routes/authRoutes');
const studyPlanRoutes = require('./routes/studyPlanRoutes');
const focusRoutes = require('./routes/focusRoutes');
const aiRoutes = require('./routes/aiRoutes');

// Import error handling middleware
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');

// Initialize Express app
const app = express();

// =====================
// GLOBAL MIDDLEWARES
// =====================

/**
 * Enable CORS
 * Allows cross-origin requests from frontend
 */
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

/**
 * Parse JSON request bodies
 * Limit payload size to prevent abuse
 */
app.use(express.json({ limit: '10kb' }));

/**
 * Parse URL-encoded request bodies
 */
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

/**
 * Request logging in development
 */
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.originalUrl}`);
    next();
  });
}

// =====================
// HEALTH CHECK ROUTE
// =====================

/**
 * @route   GET /api/health
 * @desc    Health check endpoint
 * @access  Public
 */
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AI Study Planner API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  });
});

// =====================
// API ROUTES
// =====================

/**
 * Authentication routes
 * - POST /api/auth/signup
 * - POST /api/auth/login
 * - GET /api/auth/me
 */
app.use('/api/auth', authRoutes);

/**
 * Study Plan routes (Protected)
 * - POST /api/study-plan
 * - GET /api/study-plan
 * - PUT /api/study-plan/:id
 * - DELETE /api/study-plan/:id
 */
app.use('/api/study-plan', studyPlanRoutes);

/**
 * Focus Session routes (Protected)
 * - POST /api/focus/start
 * - POST /api/focus/end
 * - GET /api/focus/history
 * - GET /api/focus/active
 */
app.use('/api/focus', focusRoutes);

/**
 * AI routes (Protected)
 * - POST /api/ai/generate-plan
 */
app.use('/api/ai', aiRoutes);

// =====================
// API DOCUMENTATION ROUTE
// =====================

/**
 * @route   GET /api
 * @desc    API documentation / welcome
 * @access  Public
 */
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to AI Study Planner API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      auth: {
        signup: 'POST /api/auth/signup',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (Protected)',
      },
      studyPlan: {
        create: 'POST /api/study-plan (Protected)',
        getAll: 'GET /api/study-plan (Protected)',
        getOne: 'GET /api/study-plan/:id (Protected)',
        update: 'PUT /api/study-plan/:id (Protected)',
        delete: 'DELETE /api/study-plan/:id (Protected)',
      },
      focus: {
        start: 'POST /api/focus/start (Protected)',
        end: 'POST /api/focus/end (Protected)',
        history: 'GET /api/focus/history (Protected)',
        active: 'GET /api/focus/active (Protected)',
      },
      ai: {
        generatePlan: 'POST /api/ai/generate-plan (Protected)',
      },
    },
    documentation: 'Include Bearer token in Authorization header for protected routes',
  });
});

// =====================
// ERROR HANDLING
// =====================

/**
 * 404 Handler - Catches requests to undefined routes
 */
app.use(notFound);

/**
 * Global Error Handler - Catches all errors
 */
app.use(errorHandler);

module.exports = app;

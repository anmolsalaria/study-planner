/**
 * Authentication Controller
 * Handles user registration and login
 */

const User = require('../models/User');
const { generateToken } = require('../utils/jwtHelper');
const { asyncHandler } = require('../middlewares/errorMiddleware');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/signup
 * @access  Public
 */
const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // Validate required fields
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please provide name, email, and password');
  }

  // Validate email format
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  if (!emailRegex.test(email)) {
    res.status(400);
    throw new Error('Please provide a valid email address');
  }

  // Validate password length
  if (password.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  // Check if user already exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    res.status(400);
    throw new Error('User with this email already exists');
  }

  // Create new user
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    provider: 'local',
  });

  // Generate JWT token
  const token = generateToken({ id: user._id });

  // Send response
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    token,
    user: user.toPublicJSON(),
  });
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Validate required fields
  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  // Find user by email and include password
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+password'
  );

  // Check if user exists
  if (!user) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  // Check if user has a password (local auth)
  if (!user.password) {
    res.status(401);
    throw new Error(
      `This account uses ${user.provider} authentication. Please sign in with ${user.provider}.`
    );
  }

  // Compare passwords
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  // Generate JWT token
  const token = generateToken({ id: user._id });

  // Send response
  res.status(200).json({
    success: true,
    message: 'Login successful',
    token,
    user: user.toPublicJSON(),
  });
});

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    user: user.toPublicJSON(),
  });
});

module.exports = {
  signup,
  login,
  getMe,
};

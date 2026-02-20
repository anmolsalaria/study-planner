/**
 * Server Entry Point
 * Initializes database connection and starts Express server
 */

// Load environment variables first
require('dotenv').config();

// Import dependencies
const app = require('./src/app');
const connectDB = require('./src/config/db');

// Define port from environment or default
const PORT = process.env.PORT || 5000;

/**
 * Start Server
 * Connects to MongoDB and starts listening for requests
 */
const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start Express server
    app.listen(PORT, () => {
      console.log('');
      console.log('=========================================');
      console.log('   🚀 AI Study Planner Backend Server');
      console.log('=========================================');
      console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`   Port: ${PORT}`);
      console.log(`   API URL: http://localhost:${PORT}/api`);
      console.log(`   Health: http://localhost:${PORT}/api/health`);
      console.log('=========================================');
      console.log('');
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err.message);
  // Close server and exit
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  process.exit(1);
});

// Start the server
startServer();

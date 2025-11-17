require('dotenv').config();
const app = require('./app');
const connectDB = require('./Infrastructure/database');
const { initializeMinIO } = require('./Infrastructure/minio');

const PORT = process.env.PORT || 3000;
let server;

// Graceful shutdown handler
const gracefulShutdown = () => {
  console.log('\n🛑 Received shutdown signal. Closing HTTP server gracefully...');
  if (server) {
    server.close(() => {
      console.log('✅ HTTP server closed.');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
};

// Process event handlers
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Unhandled promise rejection handler
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled promise rejection:', err);
  gracefulShutdown();
});

// Start server with database connection
const startServer = async () => {
  try {
    // Connect to MongoDB with retries
    console.log('🔄 Starting server...');
    await connectDB();
    console.log('📄 MongoDB connected successfully');

    // Initialize MinIO
    await initializeMinIO();

    // Start HTTP server
    server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 PMO Backend Server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🧪 Test endpoint: http://localhost:${PORT}/api/test`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    server.on('error', (error) => {
      console.error('❌ Server error:', error);
      process.exit(1);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    console.log('⏳ Will retry in 10 seconds...');
    setTimeout(startServer, 10000);
  }
};

startServer();
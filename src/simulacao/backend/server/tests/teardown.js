// Global teardown for Jest tests
// Ensures Redis and MongoDB connections are properly closed

const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

module.exports = async () => {
  try {
    // Disconnect Redis
    const redis = require('../../src/config/redis');
    if (redis) {
      if (typeof redis.quit === 'function' && redis.status && redis.status !== 'end') {
        try {
          await redis.quit();
        } catch (error) {
          // Ignore
        }
      } else if (redis.config && typeof redis.config.disconnect === 'function') {
        try {
          await redis.config.disconnect();
        } catch (error) {
          // Ignore
        }
      }
    }
  } catch (error) {
    // Ignore errors during teardown
  }

  try {
    // Disconnect MongoDB
    const { disconnectDB } = require('../../src/Infrastructure/database');
    if (disconnectDB && typeof disconnectDB === 'function') {
      await disconnectDB();
    }
  } catch (error) {
    // Ignore errors during teardown
  }

  // Stop MongoDB Memory Server if it was started
  try {
    if (global.__MONGOINSTANCE__) {
      await global.__MONGOINSTANCE__.stop();
    }
  } catch (error) {
    // Ignore
  }

  // Give time for connections to close
  await new Promise(resolve => setTimeout(resolve, 500));
};


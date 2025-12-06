// Global setup for Jest tests
// Sets up MongoDB Memory Server for tests if MONGODB_URI is not set

const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

module.exports = async () => {
  // Only use MongoDB Memory Server if MONGODB_URI is not explicitly set
  if (!process.env.MONGODB_URI && process.env.NODE_ENV === 'test') {
    try {
      mongoServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'pmo-test-db',
        },
        binary: {
          version: '7.0.0',
        },
      });

      const mongoUri = mongoServer.getUri();
      process.env.MONGODB_URI = mongoUri;
      
      // Store instance globally for teardown
      global.__MONGOINSTANCE__ = mongoServer;
      
      console.log('✅ MongoDB Memory Server started for tests');
      console.log(`📍 Test MongoDB URI: ${mongoUri}`);
    } catch (error) {
      console.error('❌ Failed to start MongoDB Memory Server:', error.message);
      console.error('   Tests will try to use external MongoDB if available');
    }
  }
};


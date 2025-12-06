const mongoose = require('mongoose');
const config = require('./config');

const connectDB = async (retries = null) => {
  // In test environment, reduce retries and timeouts for faster failure
  const isTestEnv = process.env.NODE_ENV === 'test';
  const maxRetries = retries !== null ? retries : (isTestEnv ? 1 : 5);
  const retryDelay = isTestEnv ? 1000 : 5000;
  
  try {
    const mongoUri = process.env.MONGODB_URI || config.database.mongoUri;
    
    if (!isTestEnv) {
      console.log('🔄 Attempting MongoDB connection...');
      console.log('📍 MongoDB URI:', mongoUri.replace(/password/g, '***'));
    }
    
    const options = {
      maxPoolSize: 10, // Maximum number of connections
      serverSelectionTimeoutMS: isTestEnv ? 5000 : 15000, // Faster timeout in tests
      socketTimeoutMS: isTestEnv ? 10000 : 45000, // Faster socket timeout in tests
      connectTimeoutMS: isTestEnv ? 5000 : 15000, // Faster connection timeout in tests
    };

    const conn = await mongoose.connect(mongoUri, options);
    
    if (!isTestEnv) {
      console.log(`✅ MongoDB Connected: ${conn.connection.host}:${conn.connection.port}`);
      console.log(`📁 Database: ${conn.connection.name}`);
    }
    
    // Handle connection events (suppress in test)
    if (!isTestEnv) {
      mongoose.connection.on('error', (err) => {
        console.error('❌ MongoDB connection error:', err);
      });
      
      mongoose.connection.on('disconnected', () => {
        console.log('🔌 MongoDB disconnected');
      });

      mongoose.connection.on('reconnected', () => {
        console.log('🔄 MongoDB reconnected');
      });
    }

    return conn;
  } catch (error) {
    if (!isTestEnv) {
      console.error(`❌ MongoDB connection failed (attempt ${maxRetries + 1 - (retries || maxRetries)}/${maxRetries + 1}):`, error.message);
    }
    
    if ((retries || maxRetries) > 0) {
      if (!isTestEnv) {
        console.log(`⏳ Retrying in ${retryDelay / 1000} seconds... (${retries || maxRetries} attempts left)`);
      }
      await new Promise(resolve => setTimeout(resolve, retryDelay));
      return connectDB((retries || maxRetries) - 1);
    }
    
    if (isTestEnv) {
      const errorMsg = `MongoDB connection failed. Make sure MongoDB is running.\n` +
        `  Start with: docker compose up -d backend-mongodb\n` +
        `  Or set MONGODB_URI environment variable.`;
      throw new Error(errorMsg);
    }
    
    throw error;
  }
};

const disconnectDB = async () => {
  try {
    if (mongoose.connection.readyState !== 0) { // 0 = disconnected
      await mongoose.connection.close();
      if (process.env.NODE_ENV !== 'test') {
        console.log('🛑 MongoDB connection closed');
      }
    }
  } catch (error) {
    if (process.env.NODE_ENV !== 'test') {
      console.error('❌ Error closing MongoDB connection:', error);
    }
    // Don't throw in test environment to avoid masking other errors
    if (process.env.NODE_ENV !== 'test') {
      throw error;
    }
  }
};

module.exports = connectDB;
module.exports.disconnectDB = disconnectDB;
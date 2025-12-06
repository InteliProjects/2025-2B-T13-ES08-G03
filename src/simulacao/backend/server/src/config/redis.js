const Redis = require('ioredis');

// Redis Configuration
const REDIS_URL = process.env.REDIS_URL || 'redis://backend-redis:6379';
const REDIS_HOST = process.env.REDIS_HOST || 'backend-redis';
const REDIS_PORT = process.env.REDIS_PORT || 6379;

/**
 * Redis Client Configuration for User Tracking System
 * PMO Estação da Luz - Backend Server
 */
class RedisConfig {
  constructor() {
    this.client = null;
    this.isConnected = false;
  }

  /**
   * Create and configure Redis client
   * @returns {Redis} Redis client instance
   */
  createClient() {
    if (this.client) {
      return this.client;
    }

    const isTestEnv = process.env.NODE_ENV === 'test';

    const options = {
      host: REDIS_HOST,
      port: REDIS_PORT,
      retryDelayOnFailover: 1000,
      enableReadyCheck: !isTestEnv,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      
      // Reconnection configuration - limit retries to prevent infinite loops
      retryConnect: function(times) {
        // Limit to 5 retry attempts in test, 10 in production
        const maxRetries = isTestEnv ? 5 : 10;
        if (times > maxRetries) {
          if (!isTestEnv) {
            console.error('❌ Redis max reconnection attempts reached, stopping retries');
          }
          return null; // Stop retrying
        }
        const delay = Math.min(times * 50, 2000);
        if (!isTestEnv) {
          console.log(`🔄 Redis reconnection attempt ${times}, delay: ${delay}ms`);
        }
        return delay;
      },

      // Connection timeout
      connectTimeout: 10000,
      commandTimeout: 5000,

      // Connection pool
      family: 4,
      keepAlive: true,
      
      // Error handling
      showFriendlyErrorStack: process.env.NODE_ENV === 'development',
      
      // Enable offline queue in test to allow commands to queue when disconnected
      enableOfflineQueue: true
    };

    this.client = new Redis(options);

    // Event listeners - suppress logs in test environment
    // isTestEnv is already declared above
    
    this.client.on('connect', () => {
      if (!isTestEnv) {
        console.log('🔄 Redis connecting...');
      }
    });

    this.client.on('ready', () => {
      if (!isTestEnv) {
        console.log('✅ Redis connected and ready');
      }
      this.isConnected = true;
    });

    this.client.on('error', (err) => {
      if (!isTestEnv) {
        console.error('❌ Redis connection error:', err.message);
      }
      this.isConnected = false;
    });

    this.client.on('close', () => {
      if (!isTestEnv) {
        console.log('🔌 Redis connection closed');
      }
      this.isConnected = false;
    });

    this.client.on('reconnecting', (delay) => {
      // Suppress reconnection logs in test to avoid noise
      if (!isTestEnv) {
        console.log(`⏳ Redis reconnecting in ${delay}ms...`);
      }
    });

    this.client.on('end', () => {
      if (!isTestEnv) {
        console.log('🛑 Redis connection ended');
      }
      this.isConnected = false;
    });

    return this.client;
  }

  /**
   * Get Redis client instance (singleton)
   * @returns {Redis} Redis client
   */
  getClient() {
    if (!this.client) {
      return this.createClient();
    }
    return this.client;
  }

  /**
   * Test Redis connection
   * @returns {Promise<boolean>} Connection status
   */
  async testConnection() {
    try {
      const client = this.getClient();
      // In test environment, use shorter timeout
      const timeout = process.env.NODE_ENV === 'test' ? 2000 : 5000;
      await Promise.race([
        client.ping(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Redis connection timeout')), timeout)
        )
      ]);
      return true;
    } catch (error) {
      if (process.env.NODE_ENV !== 'test') {
        console.error('❌ Redis connection test failed:', error.message);
      }
      return false;
    }
  }

  /**
   * Close Redis connection gracefully
   * @returns {Promise<void>}
   */
  async disconnect() {
    if (this.client) {
      try {
        await this.client.quit();
        console.log('✅ Redis disconnected gracefully');
      } catch (error) {
        console.error('❌ Error disconnecting Redis:', error.message);
        this.client.disconnect();
      } finally {
        this.client = null;
        this.isConnected = false;
      }
    }
  }

  /**
   * Check if Redis is connected
   * @returns {boolean} Connection status
   */
  isRedisConnected() {
    return this.isConnected && this.client && this.client.status === 'ready';
  }
}

// Singleton instance
const redisConfig = new RedisConfig();

// Get client instance
const redisClient = redisConfig.getClient();

// Export Redis client instance as default
const redis = redisClient;

// Export configuration utilities
redis.config = redisConfig;
redis.testConnection = () => redisConfig.testConnection();
redis.disconnect = () => redisConfig.disconnect();
redis.isConnected = () => redisConfig.isRedisConnected();

module.exports = redis;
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

    const options = {
      host: REDIS_HOST,
      port: REDIS_PORT,
      retryDelayOnFailover: 1000,
      enableReadyCheck: true,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      
      // Reconnection configuration
      retryConnect: function(times) {
        const delay = Math.min(times * 50, 2000);
        console.log(`🔄 Redis reconnection attempt ${times}, delay: ${delay}ms`);
        return delay;
      },

      // Connection timeout
      connectTimeout: 10000,
      commandTimeout: 5000,

      // Connection pool
      family: 4,
      keepAlive: true,
      
      // Error handling
      showFriendlyErrorStack: process.env.NODE_ENV === 'development'
    };

    this.client = new Redis(options);

    // Event listeners
    this.client.on('connect', () => {
      console.log('🔄 Redis connecting...');
    });

    this.client.on('ready', () => {
      console.log('✅ Redis connected and ready');
      this.isConnected = true;
    });

    this.client.on('error', (err) => {
      console.error('❌ Redis connection error:', err.message);
      this.isConnected = false;
    });

    this.client.on('close', () => {
      console.log('🔌 Redis connection closed');
      this.isConnected = false;
    });

    this.client.on('reconnecting', (delay) => {
      console.log(`⏳ Redis reconnecting in ${delay}ms...`);
    });

    this.client.on('end', () => {
      console.log('🛑 Redis connection ended');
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
      await client.ping();
      return true;
    } catch (error) {
      console.error('❌ Redis connection test failed:', error.message);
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

// Export Redis client instance
module.exports = redisConfig.getClient();

// Export configuration utilities
module.exports.config = redisConfig;
module.exports.testConnection = () => redisConfig.testConnection();
module.exports.disconnect = () => redisConfig.disconnect();
module.exports.isConnected = () => redisConfig.isRedisConnected();
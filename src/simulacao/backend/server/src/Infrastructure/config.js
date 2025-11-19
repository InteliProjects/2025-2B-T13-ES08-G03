require('dotenv').config();

const config = {
  // Server Configuration
  server: {
    port: process.env.PORT || 3000,
    environment: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000'
  },

  // Database Configuration
  // Se rodando localmente (fora do Docker), usar localhost. Se dentro do Docker, usar backend-mongodb
  database: {
    mongoUri: process.env.MONGODB_URI || (process.env.NODE_ENV === 'production' 
      ? 'mongodb://admin:password@backend-mongodb:27017/pmo_estacao_luz?authSource=admin'
      : 'mongodb://admin:password@localhost:27017/pmo_estacao_luz?authSource=admin'),
    username: process.env.MONGO_ROOT_USERNAME || 'admin',
    password: process.env.MONGO_ROOT_PASSWORD || 'password',
    databaseName: process.env.MONGO_DATABASE || 'pmo_estacao_luz'
  },

  // Security Configuration
  security: {
    jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 10,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },

  // File encryption configuration
  encryption: {
    algorithm: process.env.FILE_ENCRYPTION_ALGORITHM || 'aes-256-gcm',
    ivLength: parseInt(process.env.FILE_ENCRYPTION_IV_LENGTH) || 12,
    keyMaterial: process.env.FILE_ENCRYPTION_KEY
  },

  // API Configuration
  api: {
    version: process.env.API_VERSION || 'v1',
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: process.env.LOG_FILE || 'logs/app.log'
  },

  // MinIO Configuration
  minio: {
    endpoint: process.env.MINIO_ENDPOINT || 'localhost',
    port: parseInt(process.env.MINIO_PORT) || 9000,
    accessKey: process.env.MINIO_ACCESS_KEY || 'admin',
    secretKey: process.env.MINIO_SECRET_KEY || 'admin123',
    useSSL: process.env.MINIO_USE_SSL === 'true' || false,
    bucketName: process.env.MINIO_BUCKET_NAME || 'pmo-documents'
  }
};

// Validation for required environment variables
const requiredEnvVars = ['MONGODB_URI', 'JWT_SECRET'];

if (config.server.environment === 'production') {
  const missingVars = requiredEnvVars.filter(envVar => !process.env[envVar]);
  
  if (missingVars.length > 0) {
    console.error(`❌ Missing required environment variables: ${missingVars.join(', ')}`);
    process.exit(1);
  }
}

module.exports = config;

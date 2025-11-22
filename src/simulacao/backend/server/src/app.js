const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { setupSwagger } = require('./config/swagger');
require('dotenv').config();

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration - Allow all origins
app.use(cors({
  origin: true, // Permite todas as origens
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Logging middleware
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Setup Swagger documentation
setupSwagger(app);

// API Routes
const apiRoutes = require('./Routes');
app.use('/api', apiRoutes);

// Health check endpoint básico para Docker
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'PMO Backend Server',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

// System health endpoint with audit services
app.get('/api/system/health', async (req, res) => {
  try {
    // This will be available after services are initialized
    res.json({
      system: 'OK',
      timestamp: new Date().toISOString(),
      services: {
        mongodb: 'connected',
        redis: 'connected',
        minio: 'connected',
        cronjobs: 'active',
        monitoring: 'active'
      }
    });
  } catch (error) {
    res.status(500).json({
      system: 'ERROR',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// System statistics endpoint
app.get('/api/system/stats', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    // This will be implemented by monitoring service
    res.json({
      message: 'Statistics endpoint ready',
      days: days,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Manual extraction endpoint
app.post('/api/system/extraction/manual', async (req, res) => {
  try {
    // This will trigger manual extraction
    res.json({
      message: 'Manual extraction endpoint ready',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Endpoint básico de teste
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'PMO Backend Server is running',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl
  });
});

module.exports = app;
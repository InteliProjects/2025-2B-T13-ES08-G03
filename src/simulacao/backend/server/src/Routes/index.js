/**
 * Main Routes Configuration
 * PMO Estação da Luz - Backend Server
 */

const express = require('express');
const userRoutes = require('./userRoutes');
const portfolioRoutes = require('./portfolioRoutes');
const projectRoutes = require('./projectRoutes');
const { ProjectController } = require('../Controllers');

const router = express.Router();
const projectController = new ProjectController();

// Rotas principais
router.use('/users', userRoutes);
router.use('/portfolios', portfolioRoutes);
router.use('/projects', projectRoutes);

// Rotas cruzadas (relacionamentos entre entidades)
router.get('/portfolios/:portfolioId/projects', projectController.getProjectsByPortfolio);
router.get('/users/:managerId/projects', projectController.getProjectsByManager);

// Rota de health check da API
router.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    api: 'PMO API v1.0',
    endpoints: {
      users: '/api/users',
      portfolios: '/api/portfolios',
      projects: '/api/projects'
    }
  });
});

// Rota de teste da API
router.get('/test', (req, res) => {
  res.json({
    message: 'PMO API funcionando!',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development'
  });
});

module.exports = router;
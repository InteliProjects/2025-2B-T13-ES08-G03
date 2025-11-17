const express = require('express');
const { PortfolioController } = require('../Controllers');
const { authenticateToken, requireManagerOrAdmin } = require('../Middleware/auth');

const router = express.Router();
const portfolioController = new PortfolioController();

// CRUD de portfólios - Requer autenticação
router.post('/', authenticateToken, requireManagerOrAdmin, portfolioController.createPortfolio);
router.get('/', authenticateToken, portfolioController.getPortfolios);
router.get('/:id', authenticateToken, portfolioController.getPortfolioById);
router.put('/:id', authenticateToken, portfolioController.updatePortfolio);
router.delete('/:id', authenticateToken, requireManagerOrAdmin, portfolioController.deletePortfolio);

// Operações específicas - Requer autenticação
router.get('/:id/statistics', authenticateToken, portfolioController.getPortfolioStatistics);
router.get('/:id/dashboard', authenticateToken, portfolioController.getPortfolioDashboard);
router.get('/owner/:ownerId', authenticateToken, portfolioController.getPortfoliosByOwner);
router.post('/:id/transfer', authenticateToken, requireManagerOrAdmin, portfolioController.transferOwnership);

// Validações - Pode ser público ou com token
router.post('/validate', portfolioController.validatePortfolioData);

module.exports = router;
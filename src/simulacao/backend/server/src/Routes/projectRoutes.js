const express = require('express');
const { ProjectController } = require('../Controllers');
const { authenticateToken, requireManagerOrAdmin, requirePMOAdmin } = require('../Middleware/auth');
const documentRoutes = require('./documentRoutes');
const { trackUserAction, checkUserBlocked } = require('../Middleware/tracking');

const router = express.Router();
const projectController = new ProjectController();

// CRUD de projetos - Requer autenticação
router.post('/', authenticateToken, requireManagerOrAdmin, projectController.createProject);
router.get('/', authenticateToken, checkUserBlocked, trackUserAction('LIST_PROJECTS'), projectController.getProjects);
router.get('/statistics', authenticateToken, projectController.getProjectStatistics);
router.get('/:id', authenticateToken, checkUserBlocked, trackUserAction('VIEW_PROJECT'), projectController.getProjectById);
router.put('/:id', authenticateToken, projectController.updateProject);
router.delete('/:id', authenticateToken, requireManagerOrAdmin, projectController.deleteProject);

// Operações específicas do projeto - Requer autenticação
router.put('/:id/tapdata', authenticateToken, projectController.updateTapData);
router.patch('/:id/status', authenticateToken, projectController.changeProjectStatus);
router.patch('/:id/visibility', authenticateToken, requireManagerOrAdmin, projectController.toggleProjectVisibility);
router.get('/:id/dashboard', authenticateToken, checkUserBlocked, trackUserAction('VIEW_PROJECT_DASHBOARD'), projectController.getProjectDashboard);

// Gerenciamento de team - Requer PMO Admin ou Project Manager
router.post('/:id/team', authenticateToken, requireManagerOrAdmin, projectController.addTeamMember);
router.delete('/:id/team/:memberId', authenticateToken, requireManagerOrAdmin, projectController.removeTeamMember);

// Rotas de documentos (upload, list, download, delete)
router.use('/', documentRoutes);

module.exports = router;
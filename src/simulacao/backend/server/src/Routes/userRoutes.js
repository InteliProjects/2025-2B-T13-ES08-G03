const express = require('express');
const { UserController } = require('../Controllers');
const { authenticateToken } = require('../Middleware/auth');
const { trackUserAction, checkUserBlocked } = require('../Middleware/tracking');

const router = express.Router();
const userController = new UserController();

// Autenticação
router.post('/auth/login', userController.authenticateUser);

// CRUD de usuários
router.post('/', userController.createUser);
router.get('/', authenticateToken, checkUserBlocked, trackUserAction('LIST_USERS'), userController.getUsers);
router.get('/statistics', userController.getUserStatistics);
router.get('/role/:role', userController.getUsersByRole);
router.get('/:id', authenticateToken, checkUserBlocked, trackUserAction('VIEW_USER'), userController.getUserById);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

// Operações específicas
router.post('/:id/change-password', userController.changePassword);
router.get('/:id/permissions/:action', userController.checkUserPermission);
router.get('/profile/:id', authenticateToken, checkUserBlocked, trackUserAction('VIEW_USER_PROFILE'), userController.getUserProfile);

// Validações
router.post('/validate', userController.validateUserData);

module.exports = router;
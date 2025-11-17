const express = require('express');
const { UserController } = require('../Controllers');

const router = express.Router();
const userController = new UserController();

// Autenticação
router.post('/auth/login', userController.authenticateUser);

// CRUD de usuários
router.post('/', userController.createUser);
router.get('/', userController.getUsers);
router.get('/statistics', userController.getUserStatistics);
router.get('/role/:role', userController.getUsersByRole);
router.get('/:id', userController.getUserById);
router.put('/:id', userController.updateUser);
router.delete('/:id', userController.deleteUser);

// Operações específicas
router.post('/:id/change-password', userController.changePassword);
router.get('/:id/permissions/:action', userController.checkUserPermission);
router.get('/profile/:id', userController.getUserProfile);

// Validações
router.post('/validate', userController.validateUserData);

module.exports = router;
const BaseController = require('./BaseController');
const { UserService } = require('../Services');
const { generateTokens } = require('../Middleware/auth');

class UserController extends BaseController {
  constructor() {
    super(new UserService());
    this.userService = this.service;

    // Bind methods to preserve 'this' context
    this.createUser = this.createUser.bind(this);
    this.getUsers = this.getUsers.bind(this);
    this.getUserById = this.getUserById.bind(this);
    this.updateUser = this.updateUser.bind(this);
    this.deleteUser = this.deleteUser.bind(this);
    this.authenticateUser = this.authenticateUser.bind(this);
    this.changePassword = this.changePassword.bind(this);
    this.checkUserPermission = this.checkUserPermission.bind(this);
    this.getUserProfile = this.getUserProfile.bind(this);
    this.validateUserData = this.validateUserData.bind(this);
    this.getUserStatistics = this.getUserStatistics.bind(this);
    this.getUsersByRole = this.getUsersByRole.bind(this);
  }

  /**
   * POST /api/users
   * Criar novo usuário
   * @swagger
   * /api/users:
   *   post:
   *     tags: [Users]
   *     summary: Criar novo usuário
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - username
   *               - email
   *               - name
   *               - password
   *               - role
   *             properties:
   *               username:
   *                 type: string
   *               email:
   *                 type: string
   *                 format: email
   *               name:
   *                 type: string
   *               password:
   *                 type: string
   *               role:
   *                 type: string
   *                 enum: [pmo_admin, project_manager, guest]
   *     responses:
   *       201:
   *         description: Usuário criado com sucesso
   *       400:
   *         description: Dados inválidos
   */
  async createUser(req, res) {
    try {
      const result = await this.userService.createUser(req.body);
      
      if (result.success) {
        return this.created(res, result.data, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao criar usuário');
    }
  }

  /**
   * GET /api/users
   * Buscar usuários com filtros e paginação
   */
  async getUsers(req, res) {
    try {
      const { page = 1, limit = 10, role, search, sortBy = 'createdAt', sortOrder = -1 } = req.query;
      
      const filters = {};
      if (role) {filters.role = role;}
      if (search) {filters.search = search;}
      
      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy,
        sortOrder: parseInt(sortOrder)
      };

      const result = await this.userService.getUsers(filters, options);
      
      if (result.success) {
        return this.ok(res, result.data, result.message, result.pagination);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar usuários');
    }
  }

  /**
   * GET /api/users/:id
   * Buscar usuário por ID
   */
  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const result = await this.userService.getUserById(id);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar usuário');
    }
  }

  /**
   * PUT /api/users/:id
   * Atualizar usuário
   */
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const result = await this.userService.updateUser(id, req.body);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao atualizar usuário');
    }
  }

  /**
   * DELETE /api/users/:id
   * Deletar usuário (soft delete)
   */
  async deleteUser(req, res) {
    try {
      const { id } = req.params;
      const result = await this.userService.deleteUser(id);
      
      if (result.success) {
        return this.ok(res, null, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao deletar usuário');
    }
  }

  /**
   * POST /api/auth/login
   * Autenticar usuário
   */
  /**
   * POST /api/users/auth/login
   * Autenticar usuário e gerar tokens JWT
   * @swagger
   * /api/users/auth/login:
   *   post:
   *     tags: [Authentication]
   *     summary: Autenticar usuário
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - emailOrUsername
   *               - password
   *             properties:
   *               emailOrUsername:
   *                 type: string
   *                 description: Email ou username do usuário
   *               password:
   *                 type: string
   *                 description: Senha do usuário
   *     responses:
   *       200:
   *         description: Autenticação realizada com sucesso
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 data:
   *                   type: object
   *                   properties:
   *                     user:
   *                       $ref: '#/components/schemas/User'
   *                     accessToken:
   *                       type: string
   *                     refreshToken:
   *                       type: string
   *                     expiresIn:
   *                       type: string
   *       401:
   *         description: Credenciais inválidas
   */
  async authenticateUser(req, res) {
    try {
      const { emailOrUsername, password } = req.body;
      
      if (!emailOrUsername || !password) {
        return this.badRequest(res, 'Email/username e senha são obrigatórios');
      }
      
      const result = await this.userService.authenticateUser(emailOrUsername, password);
      
      if (result.success) {
        // Generate JWT tokens
        const tokens = generateTokens(result.data);
        
        return this.ok(res, {
          user: {
            id: result.data._id,
            username: result.data.username,
            email: result.data.email,
            name: result.data.name,
            role: result.data.role
          },
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          expiresIn: tokens.expiresIn
        }, result.message);
      }
      
      return this.unauthorized(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno na autenticação');
    }
  }

  /**
   * POST /api/users/:id/change-password
   * Alterar senha do usuário
   */
  async changePassword(req, res) {
    try {
      const { id } = req.params;
      const { currentPassword, newPassword } = req.body;
      
      if (!currentPassword || !newPassword) {
        return this.badRequest(res, 'Senha atual e nova senha são obrigatórias');
      }
      
      const result = await this.userService.changePassword(id, currentPassword, newPassword);
      
      if (result.success) {
        return this.ok(res, null, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      if (result.message.includes('inválida')) {
        return this.badRequest(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao alterar senha');
    }
  }

  /**
   * GET /api/users/statistics
   * Obter estatísticas de usuários
   */
  async getUserStatistics(req, res) {
    try {
      const result = await this.userService.getUserStatistics();
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao obter estatísticas');
    }
  }

  /**
   * GET /api/users/role/:role
   * Buscar usuários por role
   */
  async getUsersByRole(req, res) {
    try {
      const { role } = req.params;
      const { page = 1, limit = 10 } = req.query;
      
      const options = {
        page: parseInt(page),
        limit: parseInt(limit)
      };
      
      const result = await this.userService.getUsersByRole(role, options);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar usuários por role');
    }
  }

  /**
   * GET /api/users/:id/permissions/:action
   * Verificar se usuário tem permissão para uma ação
   */
  async checkUserPermission(req, res) {
    try {
      const { id, action } = req.params;
      const { targetRole } = req.query;
      
      const result = await this.userService.hasPermission(id, action, targetRole);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao verificar permissões');
    }
  }

  /**
   * GET /api/users/profile/:id
   * Obter perfil completo do usuário (dados seguros)
   */
  async getUserProfile(req, res) {
    try {
      const { id } = req.params;
      
      // Buscar usuário
      const userResult = await this.userService.getUserById(id);
      if (!userResult.success) {
        return this.notFound(res, userResult.message);
      }

      // TODO: Buscar estatísticas de projetos/portfólios quando implementarmos
      const profile = {
        user: userResult.data,
        // projectsCount: 0,
        // portfoliosCount: 0,
        // lastActivity: null
      };
      
      return this.ok(res, profile, 'Perfil do usuário obtido com sucesso');
    } catch (error) {
      return this.internalError(res, 'Erro interno ao obter perfil');
    }
  }

  /**
   * POST /api/users/validate
   * Validar dados do usuário (útil para frontend)
   */
  async validateUserData(req, res) {
    try {
      const { UserService } = require('../Services');
      const userService = new UserService();
      
      // Tentar criar usuário apenas para validar (sem salvar)
      const { createUserValidation } = require('../Models/User');
      const { error, value } = createUserValidation.validate(req.body);
      
      if (error) {
        return this.badRequest(res, `Dados inválidos: ${error.details[0].message}`);
      }

      // Verificar duplicatas
      const [usernameExists, emailExists] = await Promise.all([
        userService.userRepository.usernameExists(value.username),
        userService.userRepository.emailExists(value.email)
      ]);

      const issues = [];
      if (usernameExists) {issues.push('Username já existe');}
      if (emailExists) {issues.push('Email já está em uso');}

      if (issues.length > 0) {
        return this.badRequest(res, issues.join(', '));
      }

      return this.ok(res, { valid: true }, 'Dados válidos para criação de usuário');
    } catch (error) {
      return this.internalError(res, 'Erro interno na validação');
    }
  }
}

module.exports = UserController;
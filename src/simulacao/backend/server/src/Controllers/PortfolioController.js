const BaseController = require('./BaseController');
const { PortfolioService } = require('../Services');

class PortfolioController extends BaseController {
  constructor() {
    const portfolioService = new PortfolioService();
    super(portfolioService);
    this.portfolioService = portfolioService;
    
    // Bind methods para usar como middlewares
    this.createPortfolio = this.createPortfolio.bind(this);
    this.getPortfolios = this.getPortfolios.bind(this);
    this.getPortfolioById = this.getPortfolioById.bind(this);
    this.updatePortfolio = this.updatePortfolio.bind(this);
    this.deletePortfolio = this.deletePortfolio.bind(this);
    this.getPortfolioStatistics = this.getPortfolioStatistics.bind(this);
    this.getPortfoliosByOwner = this.getPortfoliosByOwner.bind(this);
    this.transferOwnership = this.transferOwnership.bind(this);
    this.validatePortfolioData = this.validatePortfolioData.bind(this);
    this.getPortfolioDashboard = this.getPortfolioDashboard.bind(this);
  }

  /**
   * POST /api/portfolios
   * Criar novo portfólio
   * @swagger
   * /api/portfolios:
   *   post:
   *     tags: [Portfolios]
   *     summary: Criar novo portfólio
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nome do portfólio
   *               description:
   *                 type: string
   *                 description: Descrição do portfólio
   *               ownerId:
   *                 type: string
   *                 description: ID do proprietário (opcional, usa usuário autenticado se não fornecido)
   *             example:
   *               name: "Portfolio Estratégico 2025"
   *               description: "Portfolio de projetos estratégicos para 2025"
   *     responses:
   *       201:
   *         description: Portfólio criado com sucesso
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/Success'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/Portfolio'
   *       400:
   *         description: Dados inválidos
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       401:
   *         description: Não autorizado
   *       403:
   *         description: Sem permissão
   */
  async createPortfolio(req, res) {
    try {
      // Extract user info from JWT token (set by auth middleware)
      if (!req.user) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const userId = req.user.id;
      const userRole = req.user.role;
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      // Set ownerId to current user if not provided
      const portfolioData = {
        ...req.body,
        ownerId: req.body.ownerId || userId.toString()
      };
      
      const result = await this.portfolioService.createPortfolio(portfolioData, userId, userRole);
      
      if (result.success) {
        return this.created(res, result.data, result.message);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao criar portfólio');
    }
  }

  /**
   * GET /api/portfolios
   * Buscar portfólios acessíveis pelo usuário
   * @swagger
   * /api/portfolios:
   *   get:
   *     tags: [Portfolios]
   *     summary: Listar portfólios acessíveis
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: page
   *         schema:
   *           type: integer
   *           default: 1
   *         description: Número da página
   *       - in: query
   *         name: limit
   *         schema:
   *           type: integer
   *           default: 10
   *         description: Itens por página
   *       - in: query
   *         name: search
   *         schema:
   *           type: string
   *         description: Buscar por nome
   *       - in: query
   *         name: ownerId
   *         schema:
   *           type: string
   *         description: Filtrar por proprietário
   *     responses:
   *       200:
   *         description: Lista de portfólios
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/Success'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       type: array
   *                       items:
   *                         $ref: '#/components/schemas/Portfolio'
   *                     pagination:
   *                       type: object
   *                       properties:
   *                         current:
   *                           type: integer
   *                         pages:
   *                           type: integer
   *                         total:
   *                           type: integer
   *                         limit:
   *                           type: integer
   *       401:
   *         description: Não autorizado
   */
  async getPortfolios(req, res) {
    try {
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const { 
        page = 1, 
        limit = 10, 
        ownerId, 
        search, 
        sortBy = 'createdAt', 
        sortOrder = -1 
      } = req.query;
      
      const filters = {};
      if (ownerId) {filters.ownerId = ownerId;}
      if (search) {filters.search = search;}
      
      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy,
        sortOrder: parseInt(sortOrder)
      };

      const result = await this.portfolioService.getPortfolios(userId, userRole, filters, options);
      
      if (result.success) {
        return this.ok(res, result.data, result.message, result.pagination);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar portfólios');
    }
  }

  /**
   * GET /api/portfolios/:id
   * Buscar portfólio por ID
   */
  async getPortfolioById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.portfolioService.getPortfolioById(id, userId, userRole);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar portfólio');
    }
  }

  /**
   * PUT /api/portfolios/:id
   * Atualizar portfólio
   */
  async updatePortfolio(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.portfolioService.updatePortfolio(id, req.body, userId, userRole);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao atualizar portfólio');
    }
  }

  /**
   * DELETE /api/portfolios/:id
   * Deletar portfólio
   */
  async deletePortfolio(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.portfolioService.deletePortfolio(id, userId, userRole);
      
      if (result.success) {
        return this.ok(res, null, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao deletar portfólio');
    }
  }

  /**
   * GET /api/portfolios/:id/statistics
   * Obter estatísticas do portfólio
   */
  async getPortfolioStatistics(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.portfolioService.getPortfolioStatistics(id, userId, userRole);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao obter estatísticas');
    }
  }

  /**
   * GET /api/portfolios/owner/:ownerId
   * Buscar portfólios por owner
   */
  async getPortfoliosByOwner(req, res) {
    try {
      const { ownerId } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1 } = req.query;
      
      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy,
        sortOrder: parseInt(sortOrder)
      };
      
      const result = await this.portfolioService.getPortfoliosByOwner(ownerId, userId, userRole, options);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar portfólios por owner');
    }
  }

  /**
   * POST /api/portfolios/:id/transfer
   * Transferir ownership do portfólio
   */
  async transferOwnership(req, res) {
    try {
      const { id } = req.params;
      const { newOwnerId } = req.body;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      if (!newOwnerId) {
        return this.badRequest(res, 'Novo owner é obrigatório');
      }
      
      const result = await this.portfolioService.transferOwnership(id, newOwnerId, userId, userRole);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      if (result.message.includes('não encontrado')) {
        return this.notFound(res, result.message);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao transferir ownership');
    }
  }

  /**
   * POST /api/portfolios/validate
   * Validar dados do portfólio
   */
  async validatePortfolioData(req, res) {
    try {
      const { isUpdate = false } = req.query;
      const result = this.portfolioService.validatePortfolioData(req.body, Boolean(isUpdate));
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno na validação');
    }
  }

  /**
   * GET /api/portfolios/:id/dashboard
   * Obter dados completos do dashboard do portfólio
   */
  async getPortfolioDashboard(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      // Buscar portfólio e estatísticas em paralelo
      const [portfolioResult, statsResult] = await Promise.all([
        this.portfolioService.getPortfolioById(id, userId, userRole),
        this.portfolioService.getPortfolioStatistics(id, userId, userRole)
      ]);
      
      if (!portfolioResult.success) {
        if (portfolioResult.message.includes('não encontrado')) {
          return this.notFound(res, portfolioResult.message);
        }
        if (portfolioResult.message.includes('permissão')) {
          return this.forbidden(res, portfolioResult.message);
        }
        return this.badRequest(res, portfolioResult.message);
      }
      
      const dashboard = {
        portfolio: portfolioResult.data,
        statistics: statsResult.success ? statsResult.data : null,
        lastUpdate: new Date().toISOString()
      };
      
      return this.ok(res, dashboard, 'Dashboard do portfólio obtido com sucesso');
    } catch (error) {
      return this.internalError(res, 'Erro interno ao obter dashboard');
    }
  }
}

module.exports = PortfolioController;
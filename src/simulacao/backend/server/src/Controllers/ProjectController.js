const BaseController = require('./BaseController');
const { ProjectService } = require('../Services');

class ProjectController extends BaseController {
  constructor() {
    const projectService = new ProjectService();
    super(projectService);
    this.projectService = projectService;
    
    // Bind methods para usar como middlewares
    this.createProject = this.createProject.bind(this);
    this.getProjects = this.getProjects.bind(this);
    this.getProjectById = this.getProjectById.bind(this);
    this.updateProject = this.updateProject.bind(this);
    this.deleteProject = this.deleteProject.bind(this);
    this.updateTapData = this.updateTapData.bind(this);
    this.addTeamMember = this.addTeamMember.bind(this);
    this.removeTeamMember = this.removeTeamMember.bind(this);
    this.getProjectsByPortfolio = this.getProjectsByPortfolio.bind(this);
    this.getProjectsByManager = this.getProjectsByManager.bind(this);
    this.getProjectStatistics = this.getProjectStatistics.bind(this);
    this.changeProjectStatus = this.changeProjectStatus.bind(this);
    this.toggleProjectVisibility = this.toggleProjectVisibility.bind(this);
  }

  /**
   * POST /api/projects
   * Criar novo projeto
   * @swagger
   * /api/projects:
   *   post:
   *     tags: [Projects]
   *     summary: Criar novo projeto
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
   *               - portfolioId
   *             properties:
   *               name:
   *                 type: string
   *                 description: Nome do projeto
   *               portfolioId:
   *                 type: string
   *                 description: ID do portfólio ao qual pertence
   *               managerId:
   *                 type: string
   *                 description: ID do gerente do projeto (opcional, usa usuário autenticado)
   *               status:
   *                 type: string
   *                 enum: [Planejamento, Execução, Concluído, Cancelado]
   *                 default: Planejamento
   *               tapData:
   *                 type: object
   *                 description: Dados TAP flexíveis (Modo Estúdio)
   *               accessControl:
   *                 type: object
   *                 properties:
   *                   team:
   *                     type: array
   *                     items:
   *                       type: string
   *                     description: IDs dos membros da equipe
   *                   isPublic:
   *                     type: boolean
   *                     default: false
   *             example:
   *               name: "Sistema de Gestão PMO"
   *               portfolioId: "6914f23104ef277a57b28b80"
   *               status: "Planejamento"
   *               tapData:
   *                 objetivo: "Desenvolver sistema de gestão"
   *                 escopo: "Frontend + Backend + BD"
   *               accessControl:
   *                 isPublic: false
   *     responses:
   *       201:
   *         description: Projeto criado com sucesso
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/Success'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/Project'
   *       400:
   *         description: Dados inválidos
   *       401:
   *         description: Não autorizado
   *       403:
   *         description: Sem permissão
   */
  async createProject(req, res) {
    try {
      if (!req.user) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const userId = req.user.id;
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.projectService.createProject(req.body, userId, userRole);
      
      if (result.success) {
        return this.created(res, result.data, result.message);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao criar projeto');
    }
  }

  /**
   * GET /api/projects
   * Buscar projetos acessíveis pelo usuário com filtros
   * @swagger
   * /api/projects:
   *   get:
   *     tags: [Projects]
   *     summary: Listar projetos acessíveis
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
   *         name: status
   *         schema:
   *           type: string
   *           enum: [Planejamento, Execução, Concluído, Cancelado]
   *         description: Filtrar por status
   *       - in: query
   *         name: portfolioId
   *         schema:
   *           type: string
   *         description: Filtrar por portfólio
   *       - in: query
   *         name: managerId
   *         schema:
   *           type: string
   *         description: Filtrar por gerente
   *     responses:
   *       200:
   *         description: Lista de projetos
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
   *                         $ref: '#/components/schemas/Project'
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
  async getProjects(req, res) {
    try {
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const { 
        page = 1, 
        limit = 10, 
        portfolioId, 
        status, 
        managerId, 
        search,
        sortBy = 'createdAt', 
        sortOrder = -1 
      } = req.query;
      
      const filters = {};
      if (portfolioId) {filters.portfolioId = portfolioId;}
      if (status) {filters.status = status;}
      if (managerId) {filters.managerId = managerId;}
      if (search) {filters.search = search;}
      
      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy,
        sortOrder: parseInt(sortOrder)
      };

      const result = await this.projectService.getProjects(userId, userRole, filters, options);
      
      if (result.success) {
        return this.ok(res, result.data, result.message, result.pagination);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar projetos');
    }
  }

  /**
   * GET /api/projects/:id
   * Buscar projeto por ID
   */
  async getProjectById(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.projectService.getProjectById(id, userId, userRole);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      if (result.message.includes('não encontrado') || result.message.includes('permissão')) {
        return this.notFound(res, 'Projeto não encontrado');
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar projeto');
    }
  }

  /**
   * PUT /api/projects/:id
   * Atualizar projeto
   */
  async updateProject(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.projectService.updateProject(id, req.body, userId, userRole);
      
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
      return this.internalError(res, 'Erro interno ao atualizar projeto');
    }
  }

  /**
   * DELETE /api/projects/:id
   * Deletar projeto
   */
  async deleteProject(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.projectService.deleteProject(id, userId, userRole);
      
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
      return this.internalError(res, 'Erro interno ao deletar projeto');
    }
  }

  /**
   * PUT /api/projects/:id/tapdata
   * Atualizar tapData do projeto (Modo Estúdio)
   * @swagger
   * /api/projects/{id}/tapdata:
   *   put:
   *     tags: [Projects]
   *     summary: Atualizar dados TAP do projeto (Modo Estúdio)
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: ID do projeto
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             description: Dados TAP flexíveis
   *             example:
   *               objetivo: "Desenvolver sistema de gestão PMO"
   *               escopo: "Frontend + Backend + Database"
   *               premissas: ["Equipe dedicada", "Prazo de 6 meses"]
   *               restricoes: ["Orçamento limitado", "Tecnologia Node.js"]
   *               stakeholders:
   *                 - nome: "João Silva"
   *                   papel: "Product Owner"
   *                 - nome: "Maria Santos"
   *                   papel: "Tech Lead"
   *               cronograma:
   *                 inicio: "2025-01-01"
   *                 fim: "2025-06-30"
   *                 fases:
   *                   - nome: "Análise"
   *                     duracao: "1 mês"
   *                   - nome: "Desenvolvimento"
   *                     duracao: "4 meses"
   *                   - nome: "Testes"
   *                     duracao: "1 mês"
   *     responses:
   *       200:
   *         description: TAP Data atualizado com sucesso
   *         content:
   *           application/json:
   *             schema:
   *               allOf:
   *                 - $ref: '#/components/schemas/Success'
   *                 - type: object
   *                   properties:
   *                     data:
   *                       $ref: '#/components/schemas/Project'
   *       401:
   *         description: Não autorizado
   *       403:
   *         description: Sem permissão para editar este projeto
   *       404:
   *         description: Projeto não encontrado
   */
  async updateTapData(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.projectService.updateTapData(id, req.body, userId, userRole);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      if (result.message.includes('não encontrado') || result.message.includes('permissão')) {
        return this.notFound(res, 'Projeto não encontrado ou sem permissão');
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao atualizar tapData');
    }
  }

  /**
   * POST /api/projects/:id/team
   * Adicionar membro ao team
   */
  async addTeamMember(req, res) {
    try {
      const { id } = req.params;
      const { memberId } = req.body;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      if (!memberId) {
        return this.badRequest(res, 'ID do membro é obrigatório');
      }
      
      const result = await this.projectService.addTeamMember(id, memberId, userId, userRole);
      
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
      return this.internalError(res, 'Erro interno ao adicionar membro');
    }
  }

  /**
   * DELETE /api/projects/:id/team/:memberId
   * Remover membro do team
   */
  async removeTeamMember(req, res) {
    try {
      const { id, memberId } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.projectService.removeTeamMember(id, memberId, userId, userRole);
      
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
      return this.internalError(res, 'Erro interno ao remover membro');
    }
  }

  /**
   * GET /api/portfolios/:portfolioId/projects
   * Buscar projetos de um portfólio
   */
  async getProjectsByPortfolio(req, res) {
    try {
      const { portfolioId } = req.params;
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
      
      const result = await this.projectService.getProjectsByPortfolio(portfolioId, userId, userRole, options);
      
      if (result.success) {
        return this.ok(res, result.data, result.message, result.pagination);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar projetos do portfólio');
    }
  }

  /**
   * GET /api/users/:managerId/projects
   * Buscar projetos gerenciados por um usuário
   */
  async getProjectsByManager(req, res) {
    try {
      const { managerId } = req.params;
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
      
      const result = await this.projectService.getProjectsByManager(managerId, userId, userRole, options);
      
      if (result.success) {
        return this.ok(res, result.data, result.message, result.pagination);
      }
      
      if (result.message.includes('permissão')) {
        return this.forbidden(res, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao buscar projetos do gerente');
    }
  }

  /**
   * GET /api/projects/statistics
   * Obter estatísticas de projetos
   */
  async getProjectStatistics(req, res) {
    try {
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.projectService.getProjectStatistics(userId, userRole);
      
      if (result.success) {
        return this.ok(res, result.data, result.message);
      }
      
      return this.badRequest(res, result.message);
    } catch (error) {
      return this.internalError(res, 'Erro interno ao obter estatísticas');
    }
  }

  /**
   * PATCH /api/projects/:id/status
   * Alterar status do projeto
   */
  async changeProjectStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      if (!status) {
        return this.badRequest(res, 'Novo status é obrigatório');
      }
      
      const result = await this.projectService.changeProjectStatus(id, status, userId, userRole);
      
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
      return this.internalError(res, 'Erro interno ao alterar status');
    }
  }

  /**
   * PATCH /api/projects/:id/visibility
   * Tornar projeto público/privado
   */
  async toggleProjectVisibility(req, res) {
    try {
      const { id } = req.params;
      const { isPublic } = req.body;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      if (typeof isPublic !== 'boolean') {
        return this.badRequest(res, 'Campo isPublic deve ser boolean');
      }
      
      const result = await this.projectService.toggleProjectVisibility(id, isPublic, userId, userRole);
      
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
      return this.internalError(res, 'Erro interno ao alterar visibilidade');
    }
  }

  /**
   * GET /api/projects/:id/dashboard
   * Obter dashboard completo do projeto
   */
  async getProjectDashboard(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];
      
      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }
      
      const result = await this.projectService.getProjectById(id, userId, userRole);
      
      if (!result.success) {
        if (result.message.includes('não encontrado') || result.message.includes('permissão')) {
          return this.notFound(res, 'Projeto não encontrado');
        }
        return this.badRequest(res, result.message);
      }
      
      const project = result.data;
      
      // Calcular métricas do dashboard
      const dashboard = {
        project,
        metrics: {
          progress: project.tapData?.progress || 0,
          kpisCount: project.tapData?.kpis?.length || 0,
          risksCount: project.tapData?.risks?.length || 0,
          teamSize: project.accessControl?.team?.length || 0,
          budget: project.tapData?.budget || 0,
          healthStatus: this.calculateHealthStatus(project),
          daysActive: this.calculateDaysActive(project.createdAt),
          isOnSchedule: this.checkScheduleStatus(project)
        },
        lastUpdate: new Date().toISOString()
      };
      
      return this.ok(res, dashboard, 'Dashboard do projeto obtido com sucesso');
    } catch (error) {
      return this.internalError(res, 'Erro interno ao obter dashboard');
    }
  }

  // Métodos auxiliares para o dashboard
  calculateHealthStatus(project) {
    if (!project.tapData?.risks || project.tapData.risks.length === 0) {
      return 'Saudável';
    }
    
    const criticalRisks = project.tapData.risks.filter(risk => risk.level === 'Crítico');
    const highRisks = project.tapData.risks.filter(risk => risk.level === 'Alto');
    
    if (criticalRisks.length > 0) {return 'Crítico';}
    if (highRisks.length > 0) {return 'Atenção';}
    return 'Moderado';
  }

  calculateDaysActive(createdAt) {
    const created = new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now - created);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  checkScheduleStatus(project) {
    if (!project.tapData?.startDate || !project.tapData?.endDate) {
      return null;
    }
    
    const now = new Date();
    const endDate = new Date(project.tapData.endDate);
    const progress = project.tapData.progress || 0;
    
    if (now > endDate && progress < 100) {
      return false; // Atrasado
    }
    
    return true; // No prazo
  }
}

module.exports = ProjectController;
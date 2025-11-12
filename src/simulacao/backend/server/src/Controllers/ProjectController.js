const BaseController = require('./BaseController');
const { ProjectService } = require('../Services');

class ProjectController extends BaseController {
  constructor() {
    super();
    this.projectService = new ProjectService();
    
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
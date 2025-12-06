const BaseService = require('./BaseService');
const { ProjectRepository, PortfolioRepository, UserRepository } = require('../Repositories');
const { createProjectValidation, updateProjectValidation } = require('../Models/Project');
const FileService = require('./FileService');

class ProjectService extends BaseService {
  constructor() {
    super();
    this.projectRepository = new ProjectRepository();
    this.portfolioRepository = new PortfolioRepository();
    this.userRepository = new UserRepository();
    this.fileService = new FileService();
  }

  /**
   * Criar novo projeto com validações RBAC completas
   * @param {Object} projectData - Dados do projeto
   * @param {string} userId - ID do usuário criador
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Projeto criado
   */
  async createProject(projectData, userId, userRole) {
    try {
      // Se managerId não foi fornecido, usar o userId como manager
      if (!projectData.managerId) {
        projectData.managerId = userId;
      }

      // Validar dados de entrada
      const { error, value } = createProjectValidation.validate(projectData);
      if (error) {
        throw new Error(`Dados inválidos: ${error.details[0].message}`);
      }

      // Verificar se portfólio existe e usuário tem acesso
      const hasPortfolioAccess = await this.portfolioRepository.hasPermission(
        value.portfolioId, 
        userId, 
        userRole
      );
      if (!hasPortfolioAccess) {
        throw new Error('Sem permissão para criar projetos neste portfólio');
      }

      // Verificar se manager existe
      const manager = await this.userRepository.findById(value.managerId);
      if (!manager) {
        throw new Error('Gerente especificado não existe');
      }

      // Verificar se manager tem role adequado
      if (!['pmo_admin', 'project_manager'].includes(manager.role)) {
        throw new Error('Gerente deve ser PMO Admin ou Project Manager');
      }

      // PMO admin pode atribuir qualquer manager
      // Project manager só pode ser manager de seus próprios projetos
      // Converter ambos para string para comparação correta
      const managerIdStr = value.managerId.toString();
      const userIdStr = userId.toString();
      if (userRole === 'project_manager' && managerIdStr !== userIdStr) {
        throw new Error('Project managers só podem ser managers de seus próprios projetos');
      }

      // Validar membros do team se especificados
      if (value.accessControl?.team?.length > 0) {
        const teamMembers = await Promise.all(
          value.accessControl.team.map(memberId => 
            this.userRepository.findById(memberId)
          )
        );

        const invalidMembers = teamMembers.filter(member => !member);
        if (invalidMembers.length > 0) {
          throw new Error('Alguns membros do team não existem');
        }
      }

      // Criar projeto
      const newProject = await this.projectRepository.create(value, userId);

      // Criar path no MinIO para o projeto (assíncrono, não bloqueia)
      this.fileService.createProjectPath(newProject._id.toString())
        .then(result => {
          if (result.success) {
            console.log(`✅ Path do projeto ${newProject._id} criado no MinIO`);
          } else {
            console.error(`⚠️ Erro ao criar path do projeto ${newProject._id}: ${result.message}`);
          }
        })
        .catch(err => {
          console.error(`⚠️ Erro ao criar path do projeto ${newProject._id}:`, err);
        });

      return {
        success: true,
        message: 'Projeto criado com sucesso',
        data: newProject
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Buscar projeto por ID com verificação de acesso RBAC
   * @param {string} id - ID do projeto
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Projeto encontrado
   */
  async getProjectById(id, userId, userRole) {
    try {
      if (!id) {
        throw new Error('ID do projeto é obrigatório');
      }

      const project = await this.projectRepository.findByIdWithAccess(id, userId, userRole);
      if (!project) {
        throw new Error('Projeto não encontrado ou sem permissão de acesso');
      }

      return {
        success: true,
        message: 'Projeto encontrado',
        data: project
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Buscar projetos acessíveis pelo usuário com filtros
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Lista de projetos
   */
  async getProjects(userId, userRole, filters = {}, options = {}) {
    try {
      const result = await this.projectRepository.findAccessibleByUser(
        userId, 
        userRole, 
        filters, 
        options
      );

      return {
        success: true,
        message: 'Projetos encontrados',
        data: result.data,
        pagination: result.pagination
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: [],
        pagination: null
      };
    }
  }

  /**
   * Atualizar projeto com validações RBAC
   * @param {string} id - ID do projeto
   * @param {Object} updateData - Dados para atualização
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Projeto atualizado
   */
  async updateProject(id, updateData, userId, userRole) {
    try {
      if (!id) {
        throw new Error('ID do projeto é obrigatório');
      }

      // Validar dados de entrada
      const { error, value } = updateProjectValidation.validate(updateData);
      if (error) {
        throw new Error(`Dados inválidos: ${error.details[0].message}`);
      }

      // Verificar se pode alterar manager
      if (value.managerId) {
        const newManager = await this.userRepository.findById(value.managerId);
        if (!newManager) {
          throw new Error('Novo gerente não encontrado');
        }

        if (!['pmo_admin', 'project_manager'].includes(newManager.role)) {
          throw new Error('Novo gerente deve ser PMO Admin ou Project Manager');
        }

        // Apenas PMO admin pode alterar manager
        if (userRole !== 'pmo_admin') {
          throw new Error('Sem permissão para alterar gerente do projeto');
        }
      }

      // Verificar se pode alterar portfólio
      if (value.portfolioId) {
        const hasPortfolioAccess = await this.portfolioRepository.hasPermission(
          value.portfolioId, 
          userId, 
          userRole
        );
        if (!hasPortfolioAccess) {
          throw new Error('Sem permissão para mover projeto para este portfólio');
        }
      }

      // Validar novos membros do team se especificados
      if (value.accessControl?.team) {
        const teamMembers = await Promise.all(
          value.accessControl.team.map(memberId => 
            this.userRepository.findById(memberId)
          )
        );

        const invalidMembers = teamMembers.filter(member => !member);
        if (invalidMembers.length > 0) {
          throw new Error('Alguns membros do team não existem');
        }
      }

      const updatedProject = await this.projectRepository.update(id, value, userId, userRole);

      return {
        success: true,
        message: 'Projeto atualizado com sucesso',
        data: updatedProject
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Deletar projeto com validações RBAC
   * @param {string} id - ID do projeto
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Resultado da operação
   */
  async deleteProject(id, userId, userRole) {
    try {
      if (!id) {
        throw new Error('ID do projeto é obrigatório');
      }

      const deleted = await this.projectRepository.delete(id, userId, userRole);

      return {
        success: deleted,
        message: deleted ? 'Projeto deletado com sucesso' : 'Erro ao deletar projeto',
        data: null
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Atualizar tapData do projeto (Modo Estúdio)
   * @param {string} id - ID do projeto
   * @param {Object} tapData - Dados do tapData
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Projeto atualizado
   */
  async updateTapData(id, tapData, userId, userRole) {
    try {
      if (!id) {
        throw new Error('ID do projeto é obrigatório');
      }

      // Verificar se projeto existe e usuário tem acesso
      const project = await this.projectRepository.findByIdWithAccess(id, userId, userRole);
      if (!project) {
        throw new Error('Projeto não encontrado ou sem permissão de acesso');
      }

      // Validar estrutura do tapData
      const validation = createProjectValidation.extract('tapData');
      const { error, value } = validation.validate(tapData);
      if (error) {
        throw new Error(`TapData inválido: ${error.details[0].message}`);
      }

      const updatedProject = await this.projectRepository.updateTapData(id, value);

      return {
        success: true,
        message: 'TapData atualizado com sucesso',
        data: updatedProject
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Adicionar membro ao team do projeto
   * @param {string} id - ID do projeto
   * @param {string} memberId - ID do usuário a adicionar
   * @param {string} userId - ID do usuário solicitante
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Projeto atualizado
   */
  async addTeamMember(id, memberId, userId, userRole) {
    try {
      if (!id || !memberId) {
        throw new Error('ID do projeto e do membro são obrigatórios');
      }

      // Verificar se projeto existe e usuário pode gerenciar team
      const project = await this.projectRepository.findByIdWithAccess(id, userId, userRole);
      if (!project) {
        throw new Error('Projeto não encontrado ou sem permissão de acesso');
      }

      // Apenas PMO admin ou gerente do projeto podem adicionar membros
      const canManageTeam = userRole === 'pmo_admin' || 
                           project.managerId._id?.toString() === userId ||
                           project.managerId.toString() === userId;

      if (!canManageTeam) {
        throw new Error('Sem permissão para gerenciar team deste projeto');
      }

      // Verificar se membro existe
      const member = await this.userRepository.findById(memberId);
      if (!member) {
        throw new Error('Usuário a ser adicionado não existe');
      }

      const updatedProject = await this.projectRepository.addTeamMember(id, memberId);

      return {
        success: true,
        message: `${member.name} adicionado ao team com sucesso`,
        data: updatedProject
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Remover membro do team do projeto
   * @param {string} id - ID do projeto
   * @param {string} memberId - ID do usuário a remover
   * @param {string} userId - ID do usuário solicitante
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Projeto atualizado
   */
  async removeTeamMember(id, memberId, userId, userRole) {
    try {
      if (!id || !memberId) {
        throw new Error('ID do projeto e do membro são obrigatórios');
      }

      // Verificar se projeto existe e usuário pode gerenciar team
      const project = await this.projectRepository.findByIdWithAccess(id, userId, userRole);
      if (!project) {
        throw new Error('Projeto não encontrado ou sem permissão de acesso');
      }

      // Apenas PMO admin ou gerente do projeto podem remover membros
      const canManageTeam = userRole === 'pmo_admin' || 
                           project.managerId._id?.toString() === userId ||
                           project.managerId.toString() === userId;

      if (!canManageTeam) {
        throw new Error('Sem permissão para gerenciar team deste projeto');
      }

      // Não permitir remover o próprio gerente
      if (memberId === (project.managerId._id?.toString() || project.managerId.toString())) {
        throw new Error('Não é possível remover o gerente do projeto do team');
      }

      const updatedProject = await this.projectRepository.removeTeamMember(id, memberId);

      return {
        success: true,
        message: 'Membro removido do team com sucesso',
        data: updatedProject
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Buscar projetos por portfólio
   * @param {string} portfolioId - ID do portfólio
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Projetos do portfólio
   */
  async getProjectsByPortfolio(portfolioId, userId, userRole, options = {}) {
    try {
      if (!portfolioId) {
        throw new Error('ID do portfólio é obrigatório');
      }

      // Verificar se pode acessar o portfólio
      const hasPortfolioAccess = await this.portfolioRepository.hasPermission(
        portfolioId, 
        userId, 
        userRole
      );
      if (!hasPortfolioAccess) {
        throw new Error('Sem permissão para acessar projetos deste portfólio');
      }

      const result = await this.projectRepository.findByPortfolio(
        portfolioId, 
        userId, 
        userRole, 
        options
      );

      return {
        success: true,
        message: 'Projetos do portfólio encontrados',
        data: result.data,
        pagination: result.pagination
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: [],
        pagination: null
      };
    }
  }

  /**
   * Buscar projetos gerenciados pelo usuário
   * @param {string} managerId - ID do gerente
   * @param {string} userId - ID do usuário solicitante
   * @param {string} userRole - Role do usuário
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Projetos gerenciados
   */
  async getProjectsByManager(managerId, userId, userRole, options = {}) {
    try {
      if (!managerId) {
        throw new Error('ID do gerente é obrigatório');
      }

      // Verificar se pode acessar projetos de outro gerente
      if (userRole !== 'pmo_admin' && managerId !== userId) {
        throw new Error('Sem permissão para acessar projetos de outros gerentes');
      }

      const result = await this.projectRepository.findByManager(managerId, options);

      return {
        success: true,
        message: 'Projetos gerenciados encontrados',
        data: result.data,
        pagination: result.pagination
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: [],
        pagination: null
      };
    }
  }

  /**
   * Obter estatísticas de projetos
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Estatísticas de projetos
   */
  async getProjectStatistics(userId, userRole) {
    try {
      const stats = await this.projectRepository.getProjectStatistics(userId, userRole);

      return {
        success: true,
        message: 'Estatísticas obtidas com sucesso',
        data: stats
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Alterar status do projeto
   * @param {string} id - ID do projeto
   * @param {string} newStatus - Novo status
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Projeto atualizado
   */
  async changeProjectStatus(id, newStatus, userId, userRole) {
    try {
      const validStatuses = ['Planejamento', 'Execução', 'Concluído', 'Cancelado'];
      if (!validStatuses.includes(newStatus)) {
        throw new Error('Status inválido');
      }

      const result = await this.updateProject(
        id, 
        { status: newStatus }, 
        userId, 
        userRole
      );

      if (result.success) {
        result.message = `Status alterado para ${newStatus} com sucesso`;
      }

      return result;
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Tornar projeto público/privado
   * @param {string} id - ID do projeto
   * @param {boolean} isPublic - Se projeto deve ser público
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Projeto atualizado
   */
  async toggleProjectVisibility(id, isPublic, userId, userRole) {
    try {
      const result = await this.updateProject(
        id, 
        { 
          accessControl: { 
            isPublic: Boolean(isPublic) 
          } 
        }, 
        userId, 
        userRole
      );

      if (result.success) {
        result.message = `Projeto tornado ${isPublic ? 'público' : 'privado'} com sucesso`;
      }

      return result;
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }
}

module.exports = ProjectService;
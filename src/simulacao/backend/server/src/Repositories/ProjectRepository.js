const BaseRepository = require('./BaseRepository');
const { Project } = require('../Models/Project');
const mongoose = require('mongoose');

class ProjectRepository extends BaseRepository {
  constructor() {
    super(Project);
  }

  /**
   * Buscar projeto por ID
   * @param {string} id - ID do projeto
   * @returns {Promise<Object|null>} - Projeto encontrado
   */
  async findById(id) {
    try {
      const project = await this.model
        .findById(id)
        .notDeleted()
        .populate('managerId', 'name username email')
        .populate('portfolioId', 'name')
        .populate('accessControl.team', 'name username email')
        .exec();

      return project ? project.toSafeObject() : null;
    } catch (error) {
      throw new Error(`Erro ao buscar projeto: ${error.message}`);
    }
  }

  /**
   * Buscar todos os projetos
   * @param {Object} filter - Filtros de busca
   * @returns {Promise<Array>} - Lista de projetos
   */
  async findAll(filter = {}) {
    try {
      return await this.model
        .find(filter)
        .notDeleted()
        .populate('managerId', 'name username email')
        .populate('portfolioId', 'name')
        .sort({ createdAt: -1 })
        .lean()
        .exec();
    } catch (error) {
      throw new Error(`Erro ao buscar projetos: ${error.message}`);
    }
  }

  /**
   * Buscar projetos acessíveis por usuário (RBAC)
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Projetos acessíveis
   */
  async findAccessibleByUser(userId, userRole, filters = {}, options = {}) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1 } = options;
      const skip = (page - 1) * limit;

      // Construir query base
      const query = { deletedAt: null };

      // Aplicar RBAC
      if (userRole === 'pmo_admin') {
        // PMO Admin vê todos os projetos
      } else if (userRole === 'project_manager') {
        // Project Manager vê projetos que gerencia ou está no team
        query.$or = [
          { managerId: userId },
          { 'accessControl.team': userId },
          { 'accessControl.isPublic': true }
        ];
      } else {
        // Guest vê apenas projetos públicos ou onde está no team
        query.$or = [
          { 'accessControl.isPublic': true },
          { 'accessControl.team': userId }
        ];
      }

      // Aplicar filtros adicionais
      if (filters.portfolioId) {
        query.portfolioId = filters.portfolioId;
      }

      if (filters.status) {
        query.status = filters.status;
      }

      if (filters.managerId) {
        query.managerId = filters.managerId;
      }

      if (filters.search) {
        query.$and = query.$and || [];
        query.$and.push({
          $or: [
            { name: { $regex: filters.search, $options: 'i' } },
            { 'tapData.objective': { $regex: filters.search, $options: 'i' } }
          ]
        });
      }

      // Executar queries em paralelo
      const [projects, total] = await Promise.all([
        this.model
          .find(query)
          .populate('portfolioId', 'name')
          .populate('managerId', 'name username email')
          .populate('accessControl.team', 'name username')
          .sort({ [sortBy]: sortOrder })
          .skip(skip)
          .limit(limit)
          .lean()
          .exec(),
        this.model.countDocuments(query)
      ]);

      return {
        data: projects,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      };
    } catch (error) {
      throw new Error(`Erro ao buscar projetos acessíveis: ${error.message}`);
    }
  }

  /**
   * Buscar projeto por ID com verificação de acesso
   * @param {string} id - ID do projeto
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object|null>} - Projeto ou null
   */
  async findByIdWithAccess(id, userId, userRole) {
    try {
      const project = await this.model
        .findById(id)
        .notDeleted()
        .populate('portfolioId', 'name ownerId')
        .populate('managerId', 'name username email')
        .populate('accessControl.team', 'name username')
        .exec();

      if (!project) {
        return null;
      }

      // Verificar acesso RBAC
      if (!this.hasAccess(project, userId, userRole)) {
        return null;
      }

      return project.toSafeObject();
    } catch (error) {
      // Se o ID não é válido, retornar null em vez de erro
      if (error.name === 'CastError') {
        return null;
      }
      throw new Error(`Erro ao buscar projeto: ${error.message}`);
    }
  }

  /**
   * Verificar se usuário tem acesso ao projeto
   * @param {Object} project - Objeto do projeto
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {boolean} - True se tem acesso
   */
  hasAccess(project, userId, userRole) {
    // PMO Admin tem acesso total
    if (userRole === 'pmo_admin') {
      return true;
    }

    // Projeto público
    if (project.accessControl && project.accessControl.isPublic) {
      return true;
    }

    // Gerente do projeto - verificar tanto objeto populado quanto ID direto
    const managerId = project.managerId?._id?.toString() || project.managerId?.toString() || project.managerId;
    if (managerId && managerId.toString() === userId.toString()) {
      return true;
    }

    // Membro do team
    if (project.accessControl && project.accessControl.team) {
      const isTeamMember = project.accessControl.team.some(member => {
        const memberId = member._id?.toString() || member.toString();
        return memberId === userId.toString();
      });
      if (isTeamMember) {
        return true;
      }
    }

    return false;
  }

  /**
   * Buscar projetos por portfólio
   * @param {string} portfolioId - ID do portfólio
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Array>} - Lista de projetos
   */
  async findByPortfolio(portfolioId, userId, userRole, options = {}) {
    return this.findAccessibleByUser(userId, userRole, { portfolioId }, options);
  }

  /**
   * Buscar projetos por status
   * @param {string} status - Status do projeto
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Array>} - Lista de projetos
   */
  async findByStatus(status, userId, userRole, options = {}) {
    return this.findAccessibleByUser(userId, userRole, { status }, options);
  }

  /**
   * Buscar projetos gerenciados por usuário
   * @param {string} managerId - ID do gerente
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Projetos gerenciados
   */
  async findByManager(managerId, options = {}) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1 } = options;
      const skip = (page - 1) * limit;

      const [projects, total] = await Promise.all([
        this.model
          .find({ managerId, deletedAt: null })
          .populate('portfolioId', 'name')
          .populate('managerId', 'name username email')
          .sort({ [sortBy]: sortOrder })
          .skip(skip)
          .limit(limit)
          .lean()
          .exec(),
        this.model.countDocuments({ managerId, deletedAt: null })
      ]);

      return {
        data: projects,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      };
    } catch (error) {
      throw new Error(`Erro ao buscar projetos por gerente: ${error.message}`);
    }
  }

  /**
   * Adicionar membro ao team do projeto
   * @param {string} projectId - ID do projeto
   * @param {string} userId - ID do usuário a adicionar
   * @returns {Promise<Object>} - Projeto atualizado
   */
  async addTeamMember(projectId, userId) {
    try {
      const project = await this.model
        .findByIdAndUpdate(
          projectId,
          { 
            $addToSet: { 'accessControl.team': userId },
            updatedAt: new Date()
          },
          { new: true, runValidators: true }
        )
        .notDeleted()
        .populate('accessControl.team', 'name username');

      if (!project) {
        throw new Error('Projeto não encontrado');
      }

      return project.toSafeObject();
    } catch (error) {
      throw new Error(`Erro ao adicionar membro ao team: ${error.message}`);
    }
  }

  /**
   * Remover membro do team do projeto
   * @param {string} projectId - ID do projeto
   * @param {string} userId - ID do usuário a remover
   * @returns {Promise<Object>} - Projeto atualizado
   */
  async removeTeamMember(projectId, userId) {
    try {
      const project = await this.model
        .findByIdAndUpdate(
          projectId,
          { 
            $pull: { 'accessControl.team': userId },
            updatedAt: new Date()
          },
          { new: true, runValidators: true }
        )
        .notDeleted()
        .populate('accessControl.team', 'name username');

      if (!project) {
        throw new Error('Projeto não encontrado');
      }

      return project.toSafeObject();
    } catch (error) {
      throw new Error(`Erro ao remover membro do team: ${error.message}`);
    }
  }

  /**
   * Atualizar tapData do projeto
   * @param {string} projectId - ID do projeto
   * @param {Object} tapData - Novos dados do tapData
   * @returns {Promise<Object>} - Projeto atualizado
   */
  async updateTapData(projectId, tapData) {
    try {
      const project = await this.model
        .findByIdAndUpdate(
          projectId,
          { 
            tapData,
            updatedAt: new Date()
          },
          { new: true, runValidators: true }
        )
        .notDeleted()
        .populate('portfolioId', 'name')
        .populate('managerId', 'name username email');

      if (!project) {
        throw new Error('Projeto não encontrado');
      }

      return project.toSafeObject();
    } catch (error) {
      throw new Error(`Erro ao atualizar tapData: ${error.message}`);
    }
  }

  /**
   * Estatísticas de projetos por status
   * @param {string} userId - ID do usuário (para filtrar por acesso)
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Estatísticas por status
   */
  async getProjectStatistics(userId, userRole) {
    try {
      // Construir match query baseado em RBAC
      const matchStage = { deletedAt: null };

      if (userRole !== 'pmo_admin') {
        matchStage.$or = [
          { managerId: new mongoose.Types.ObjectId(userId) },
          { 'accessControl.team': new mongoose.Types.ObjectId(userId) },
          { 'accessControl.isPublic': true }
        ];
      }

      const stats = await this.model.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
            averageProgress: { $avg: '$tapData.progress' },
            totalBudget: { 
              $sum: { $ifNull: ['$tapData.budget', 0] }
            }
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$count' },
            byStatus: {
              $push: {
                status: '$_id',
                count: '$count',
                averageProgress: '$averageProgress',
                totalBudget: '$totalBudget'
              }
            },
            totalBudget: { $sum: '$totalBudget' },
            overallProgress: { $avg: '$averageProgress' }
          }
        },
        {
          $project: {
            _id: 0,
            total: 1,
            byStatus: 1,
            totalBudget: 1,
            overallProgress: { $round: ['$overallProgress', 2] }
          }
        }
      ]);

      // Estruturar resultado
      const result = stats[0] || {
        total: 0,
        byStatus: [],
        totalBudget: 0,
        overallProgress: 0
      };

      // Converter array byStatus para objeto
      const statusStats = {
        Planejamento: 0,
        Execução: 0,
        Concluído: 0,
        Cancelado: 0
      };

      result.byStatus.forEach(item => {
        statusStats[item.status] = item.count;
      });

      return {
        total: result.total,
        byStatus: statusStats,
        totalBudget: result.totalBudget,
        overallProgress: result.overallProgress
      };
    } catch (error) {
      throw new Error(`Erro ao obter estatísticas de projetos: ${error.message}`);
    }
  }

  /**
   * Criar projeto com validações RBAC
   * @param {Object} projectData - Dados do projeto
   * @param {string} userId - ID do usuário
   * @returns {Promise<Object>} - Projeto criado
   */
  async create(projectData, userId) {
    try {
      // Garantir que o criador está no team
      if (!projectData.accessControl) {
        projectData.accessControl = { team: [], isPublic: false };
      }

      if (!projectData.accessControl.team.includes(userId)) {
        projectData.accessControl.team.push(userId);
      }

      const project = new this.model(projectData);
      const savedProject = await project.save();
      
      // Retornar com populações
      await savedProject.populate([
        { path: 'portfolioId', select: 'name' },
        { path: 'managerId', select: 'name username email' },
        { path: 'accessControl.team', select: 'name username' }
      ]);

      return savedProject.toSafeObject();
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Nome do projeto já existe no portfólio');
      }
      throw new Error(`Erro ao criar projeto: ${error.message}`);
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
  async update(id, updateData, userId, userRole) {
    try {
      // Buscar projeto para verificar acesso
      const existingProject = await this.model.findById(id).notDeleted();
      if (!existingProject) {
        throw new Error('Projeto não encontrado');
      }

      // Verificar se tem permissão para editar
      if (!this.hasAccess(existingProject, userId, userRole)) {
        throw new Error('Sem permissão para editar este projeto');
      }

      const updatedProject = await this.model
        .findByIdAndUpdate(
          id,
          { ...updateData, updatedAt: new Date() },
          { new: true, runValidators: true }
        )
        .notDeleted()
        .populate('portfolioId', 'name')
        .populate('managerId', 'name username email')
        .populate('accessControl.team', 'name username');

      return updatedProject.toSafeObject();
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Nome do projeto já existe no portfólio');
      }
      throw new Error(`Erro ao atualizar projeto: ${error.message}`);
    }
  }

  /**
   * Deletar projeto com validações RBAC
   * @param {string} id - ID do projeto
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<boolean>} - True se deletado
   */
  async delete(id, userId, userRole) {
    try {
      // Buscar projeto para verificar acesso
      const project = await this.model.findById(id).notDeleted();
      if (!project) {
        throw new Error('Projeto não encontrado');
      }

      // Apenas PMO Admin ou gerente do projeto podem deletar
      const canDelete = userRole === 'pmo_admin' || 
                       project.managerId.toString() === userId;

      if (!canDelete) {
        throw new Error('Sem permissão para deletar este projeto');
      }

      return await super.delete(id);
    } catch (error) {
      throw new Error(`Erro ao deletar projeto: ${error.message}`);
    }
  }
}

module.exports = ProjectRepository;
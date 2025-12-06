const BaseRepository = require('./BaseRepository');
const { Portfolio } = require('../Models/Portfolio');

class PortfolioRepository extends BaseRepository {
  constructor() {
    super(Portfolio);
  }

  /**
   * Buscar portfólios por owner
   * @param {string} ownerId - ID do owner
   * @param {Object} options - Opções de paginação e ordenação
   * @returns {Promise<Array>} - Lista de portfólios
   */
  async findByOwner(ownerId, options = {}) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1 } = options;
      const skip = (page - 1) * limit;

      return await this.model
        .find({ ownerId })
        .notDeleted()
        .populate('ownerId', 'name username email')
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec();
    } catch (error) {
      throw new Error(`Erro ao buscar portfólios por owner: ${error.message}`);
    }
  }

  /**
   * Buscar portfólio por ID
   * @param {string} id - ID do portfólio
   * @returns {Promise<Object|null>} - Portfólio encontrado
   */
  async findById(id) {
    try {
      const portfolio = await this.model
        .findById(id)
        .notDeleted()
        .populate('ownerId', 'name username email')
        .exec();

      return portfolio ? portfolio.toSafeObject() : null;
    } catch (error) {
      throw new Error(`Erro ao buscar portfólio: ${error.message}`);
    }
  }

  /**
   * Buscar todos os portfólios
   * @param {Object} filter - Filtros de busca
   * @returns {Promise<Array>} - Lista de portfólios
   */
  async findAll(filter = {}) {
    try {
      return await this.model
        .find(filter)
        .notDeleted()
        .populate('ownerId', 'name username email')
        .sort({ createdAt: -1 })
        .lean()
        .exec();
    } catch (error) {
      throw new Error(`Erro ao buscar portfólios: ${error.message}`);
    }
  }

  /**
   * Buscar portfólio com contagem de projetos
   * @param {string} id - ID do portfólio
   * @returns {Promise<Object|null>} - Portfólio com metadados
   */
  async findByIdWithProjectCount(id) {
    try {
      const portfolio = await this.model
        .findById(id)
        .notDeleted()
        .populate('ownerId', 'name username email')
        .populate('projectCount')
        .exec();

      return portfolio ? portfolio.toSafeObject() : null;
    } catch (error) {
      throw new Error(`Erro ao buscar portfólio: ${error.message}`);
    }
  }

  /**
   * Buscar portfólios com projetos
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Resultado com dados e metadados
   */
  async findAllWithProjects(filters = {}, options = {}) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1 } = options;
      const skip = (page - 1) * limit;

      // Construir query de filtros
      const query = { deletedAt: null };
      
      if (filters.ownerId) {
        query.ownerId = filters.ownerId;
      }

      if (filters.search) {
        query.$or = [
          { name: { $regex: filters.search, $options: 'i' } },
          { description: { $regex: filters.search, $options: 'i' } }
        ];
      }

      // Buscar portfólios com contagem de projetos
      const pipeline = [
        { $match: query },
        {
          $lookup: {
            from: 'projects',
            localField: '_id',
            foreignField: 'portfolioId',
            as: 'projects',
            pipeline: [
              { $match: { deletedAt: null } },
              { $project: { _id: 1, name: 1, status: 1 } }
            ]
          }
        },
        {
          $lookup: {
            from: 'users',
            localField: 'ownerId',
            foreignField: '_id',
            as: 'owner',
            pipeline: [
              { $project: { name: 1, username: 1, email: 1 } }
            ]
          }
        },
        {
          $addFields: {
            projectCount: { $size: '$projects' },
            owner: { $arrayElemAt: ['$owner', 0] }
          }
        },
        { $sort: { [sortBy]: sortOrder } },
        { $skip: skip },
        { $limit: limit }
      ];

      const [portfolios, total] = await Promise.all([
        this.model.aggregate(pipeline).exec(),
        this.model.countDocuments(query)
      ]);

      return {
        data: portfolios,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      };
    } catch (error) {
      throw new Error(`Erro ao buscar portfólios: ${error.message}`);
    }
  }

  /**
   * Verificar se usuário tem permissão no portfólio
   * @param {string} portfolioId - ID do portfólio
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<boolean>} - True se tem permissão
   */
  async hasPermission(portfolioId, userId, userRole) {
    try {
      // PMO Admin tem acesso a tudo
      if (userRole === 'pmo_admin') {
        return true;
      }

      // Verificar se é o owner
      const portfolio = await this.model
        .findById(portfolioId)
        .notDeleted()
        .lean()
        .exec();

      if (!portfolio) {
        return false;
      }

      // Comparar IDs convertendo ambos para string
      const ownerId = portfolio.ownerId?.toString() || portfolio.ownerId;
      const user = userId?.toString() || userId;
      return ownerId === user;
    } catch (error) {
      throw new Error(`Erro ao verificar permissão: ${error.message}`);
    }
  }

  /**
   * Buscar portfólios acessíveis por usuário
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Portfólios acessíveis
   */
  async findAccessibleByUser(userId, userRole, options = {}) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1 } = options;
      const skip = (page - 1) * limit;

      const query = { deletedAt: null };

      // Se não for PMO Admin, filtrar apenas os próprios portfólios
      if (userRole !== 'pmo_admin') {
        query.ownerId = userId;
      }

      const [portfolios, total] = await Promise.all([
        this.model
          .find(query)
          .populate('ownerId', 'name username email')
          .populate('projectCount')
          .sort({ [sortBy]: sortOrder })
          .skip(skip)
          .limit(limit)
          .lean()
          .exec(),
        this.model.countDocuments(query)
      ]);

      return {
        data: portfolios,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      };
    } catch (error) {
      throw new Error(`Erro ao buscar portfólios acessíveis: ${error.message}`);
    }
  }

  /**
   * Estatísticas do portfólio
   * @param {string} portfolioId - ID do portfólio
   * @returns {Promise<Object>} - Estatísticas detalhadas
   */
  async getStatistics(portfolioId) {
    try {
      const stats = await this.model.aggregate([
        { $match: { _id: portfolioId, deletedAt: null } },
        {
          $lookup: {
            from: 'projects',
            localField: '_id',
            foreignField: 'portfolioId',
            as: 'projects',
            pipeline: [
              { $match: { deletedAt: null } }
            ]
          }
        },
        {
          $project: {
            name: 1,
            totalProjects: { $size: '$projects' },
            projectsByStatus: {
              $reduce: {
                input: '$projects',
                initialValue: {
                  Planejamento: 0,
                  Execução: 0,
                  Concluído: 0,
                  Cancelado: 0
                },
                in: {
                  Planejamento: {
                    $cond: [
                      { $eq: ['$$this.status', 'Planejamento'] },
                      { $add: ['$$value.Planejamento', 1] },
                      '$$value.Planejamento'
                    ]
                  },
                  Execução: {
                    $cond: [
                      { $eq: ['$$this.status', 'Execução'] },
                      { $add: ['$$value.Execução', 1] },
                      '$$value.Execução'
                    ]
                  },
                  Concluído: {
                    $cond: [
                      { $eq: ['$$this.status', 'Concluído'] },
                      { $add: ['$$value.Concluído', 1] },
                      '$$value.Concluído'
                    ]
                  },
                  Cancelado: {
                    $cond: [
                      { $eq: ['$$this.status', 'Cancelado'] },
                      { $add: ['$$value.Cancelado', 1] },
                      '$$value.Cancelado'
                    ]
                  }
                }
              }
            },
            averageProgress: {
              $cond: {
                if: { $gt: [{ $size: '$projects' }, 0] },
                then: { $avg: '$projects.tapData.progress' },
                else: 0
              }
            },
            totalBudget: {
              $sum: {
                $map: {
                  input: '$projects',
                  as: 'project',
                  in: { $ifNull: ['$$project.tapData.budget', 0] }
                }
              }
            }
          }
        }
      ]);

      return stats[0] || null;
    } catch (error) {
      throw new Error(`Erro ao obter estatísticas do portfólio: ${error.message}`);
    }
  }

  /**
   * Criar portfólio com validações específicas
   * @param {Object} portfolioData - Dados do portfólio
   * @returns {Promise<Object>} - Portfólio criado
   */
  async create(portfolioData) {
    try {
      const portfolio = new this.model(portfolioData);
      const savedPortfolio = await portfolio.save();
      
      // Retornar com owner populado
      await savedPortfolio.populate('ownerId', 'name username email');
      return savedPortfolio.toSafeObject();
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Nome do portfólio já existe');
      }
      throw new Error(`Erro ao criar portfólio: ${error.message}`);
    }
  }

  /**
   * Atualizar portfólio com validações
   * @param {string} id - ID do portfólio
   * @param {Object} updateData - Dados para atualização
   * @returns {Promise<Object>} - Portfólio atualizado
   */
  async update(id, updateData) {
    try {
      const updatedPortfolio = await this.model
        .findByIdAndUpdate(
          id,
          { ...updateData, updatedAt: new Date() },
          { new: true, runValidators: true }
        )
        .notDeleted()
        .populate('ownerId', 'name username email');

      if (!updatedPortfolio) {
        throw new Error('Portfólio não encontrado');
      }

      return updatedPortfolio.toSafeObject();
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Nome do portfólio já existe');
      }
      throw new Error(`Erro ao atualizar portfólio: ${error.message}`);
    }
  }

  /**
   * Deletar portfólio (soft delete) com validações
   * @param {string} id - ID do portfólio
   * @returns {Promise<boolean>} - True se deletado com sucesso
   */
  async delete(id) {
    try {
      // Verificar se existem projetos ativos no portfólio
      const { Project } = require('../Models/Project');
      const activeProjectsCount = await Project.countDocuments({
        portfolioId: id,
        deletedAt: null
      });

      if (activeProjectsCount > 0) {
        throw new Error('Não é possível deletar portfólio com projetos ativos');
      }

      return await super.delete(id);
    } catch (error) {
      throw new Error(`Erro ao deletar portfólio: ${error.message}`);
    }
  }
}

module.exports = PortfolioRepository;
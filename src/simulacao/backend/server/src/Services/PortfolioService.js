const BaseService = require('./BaseService');
const { PortfolioRepository, UserRepository } = require('../Repositories');
const { createPortfolioValidation, updatePortfolioValidation } = require('../Models/Portfolio');

class PortfolioService extends BaseService {
  constructor() {
    super();
    this.portfolioRepository = new PortfolioRepository();
    this.userRepository = new UserRepository();
  }

  /**
   * Criar novo portfólio com validações
   * @param {Object} portfolioData - Dados do portfólio
   * @param {string} userId - ID do usuário criador
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Portfólio criado
   */
  async createPortfolio(portfolioData, userId, userRole) {
    try {
      // Verificar permissões
      if (!['pmo_admin', 'project_manager'].includes(userRole)) {
        throw new Error('Sem permissão para criar portfólios');
      }

      // Validar dados de entrada
      const { error, value } = createPortfolioValidation.validate(portfolioData);
      if (error) {
        throw new Error(`Dados inválidos: ${error.details[0].message}`);
      }

      // Verificar se o owner existe
      const owner = await this.userRepository.findById(value.ownerId);
      if (!owner) {
        throw new Error('Owner especificado não existe');
      }

      // PMO admin pode criar portfólio para qualquer usuário
      // Project manager só pode criar para si mesmo
      if (userRole === 'project_manager' && value.ownerId !== userId) {
        throw new Error('Project managers só podem criar portfólios para si mesmos');
      }

      // Criar portfólio
      const newPortfolio = await this.portfolioRepository.create(value);

      return {
        success: true,
        message: 'Portfólio criado com sucesso',
        data: newPortfolio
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
   * Buscar portfólio por ID com verificação de acesso
   * @param {string} id - ID do portfólio
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Portfólio encontrado
   */
  async getPortfolioById(id, userId, userRole) {
    try {
      if (!id) {
        throw new Error('ID do portfólio é obrigatório');
      }

      // Buscar portfólio com contagem de projetos
      const portfolio = await this.portfolioRepository.findByIdWithProjectCount(id);
      if (!portfolio) {
        throw new Error('Portfólio não encontrado');
      }

      // Verificar permissão de acesso
      const hasPermission = await this.portfolioRepository.hasPermission(id, userId, userRole);
      if (!hasPermission) {
        throw new Error('Sem permissão para acessar este portfólio');
      }

      return {
        success: true,
        message: 'Portfólio encontrado',
        data: portfolio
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
   * Buscar portfólios acessíveis pelo usuário
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Lista de portfólios
   */
  async getPortfolios(userId, userRole, filters = {}, options = {}) {
    try {
      let result;

      if (filters.ownerId || filters.search) {
        // Se há filtros específicos, usar busca geral com filtros
        const searchFilters = { ...filters };
        
        // Se não for PMO admin, filtrar apenas portfólios próprios
        if (userRole !== 'pmo_admin' && !searchFilters.ownerId) {
          searchFilters.ownerId = userId;
        }

        result = await this.portfolioRepository.findAllWithProjects(searchFilters, options);
      } else {
        // Buscar portfólios acessíveis baseado no role
        result = await this.portfolioRepository.findAccessibleByUser(userId, userRole, options);
      }

      return {
        success: true,
        message: 'Portfólios encontrados',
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
   * Atualizar portfólio
   * @param {string} id - ID do portfólio
   * @param {Object} updateData - Dados para atualização
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Portfólio atualizado
   */
  async updatePortfolio(id, updateData, userId, userRole) {
    try {
      if (!id) {
        throw new Error('ID do portfólio é obrigatório');
      }

      // Validar dados de entrada
      const { error, value } = updatePortfolioValidation.validate(updateData);
      if (error) {
        throw new Error(`Dados inválidos: ${error.details[0].message}`);
      }

      // Verificar se portfólio existe e usuário tem permissão
      const hasPermission = await this.portfolioRepository.hasPermission(id, userId, userRole);
      if (!hasPermission) {
        throw new Error('Sem permissão para editar este portfólio');
      }

      // Se está alterando o owner, verificar permissões
      if (value.ownerId) {
        // Apenas PMO admin pode alterar owner
        if (userRole !== 'pmo_admin') {
          throw new Error('Sem permissão para alterar owner do portfólio');
        }

        // Verificar se novo owner existe
        const newOwner = await this.userRepository.findById(value.ownerId);
        if (!newOwner) {
          throw new Error('Novo owner especificado não existe');
        }
      }

      const updatedPortfolio = await this.portfolioRepository.update(id, value);

      return {
        success: true,
        message: 'Portfólio atualizado com sucesso',
        data: updatedPortfolio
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
   * Deletar portfólio
   * @param {string} id - ID do portfólio
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Resultado da operação
   */
  async deletePortfolio(id, userId, userRole) {
    try {
      if (!id) {
        throw new Error('ID do portfólio é obrigatório');
      }

      // Verificar se portfólio existe e usuário tem permissão
      const hasPermission = await this.portfolioRepository.hasPermission(id, userId, userRole);
      if (!hasPermission) {
        throw new Error('Sem permissão para deletar este portfólio');
      }

      // Verificar se há projetos ativos (será verificado no repository)
      const deleted = await this.portfolioRepository.delete(id);

      return {
        success: deleted,
        message: deleted ? 'Portfólio deletado com sucesso' : 'Erro ao deletar portfólio',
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
   * Obter estatísticas do portfólio
   * @param {string} id - ID do portfólio
   * @param {string} userId - ID do usuário
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Estatísticas do portfólio
   */
  async getPortfolioStatistics(id, userId, userRole) {
    try {
      if (!id) {
        throw new Error('ID do portfólio é obrigatório');
      }

      // Verificar permissão de acesso
      const hasPermission = await this.portfolioRepository.hasPermission(id, userId, userRole);
      if (!hasPermission) {
        throw new Error('Sem permissão para acessar estatísticas deste portfólio');
      }

      const stats = await this.portfolioRepository.getStatistics(id);
      if (!stats) {
        throw new Error('Portfólio não encontrado ou sem dados');
      }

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
   * Buscar portfólios por owner
   * @param {string} ownerId - ID do owner
   * @param {string} userId - ID do usuário solicitante
   * @param {string} userRole - Role do usuário
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Portfólios do owner
   */
  async getPortfoliosByOwner(ownerId, userId, userRole, options = {}) {
    try {
      if (!ownerId) {
        throw new Error('ID do owner é obrigatório');
      }

      // Verificar se pode acessar portfólios de outro usuário
      if (userRole !== 'pmo_admin' && ownerId !== userId) {
        throw new Error('Sem permissão para acessar portfólios de outros usuários');
      }

      // Verificar se owner existe
      const owner = await this.userRepository.findById(ownerId);
      if (!owner) {
        throw new Error('Owner não encontrado');
      }

      const portfolios = await this.portfolioRepository.findByOwner(ownerId, options);

      return {
        success: true,
        message: `Portfólios de ${owner.name} encontrados`,
        data: portfolios
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: []
      };
    }
  }

  /**
   * Transferir ownership de um portfólio
   * @param {string} id - ID do portfólio
   * @param {string} newOwnerId - ID do novo owner
   * @param {string} userId - ID do usuário solicitante
   * @param {string} userRole - Role do usuário
   * @returns {Promise<Object>} - Portfólio com novo owner
   */
  async transferOwnership(id, newOwnerId, userId, userRole) {
    try {
      // Apenas PMO admin pode transferir ownership
      if (userRole !== 'pmo_admin') {
        throw new Error('Sem permissão para transferir ownership de portfólios');
      }

      if (!id || !newOwnerId) {
        throw new Error('ID do portfólio e novo owner são obrigatórios');
      }

      // Verificar se portfólio existe
      const portfolio = await this.portfolioRepository.findById(id);
      if (!portfolio) {
        throw new Error('Portfólio não encontrado');
      }

      // Verificar se novo owner existe
      const newOwner = await this.userRepository.findById(newOwnerId);
      if (!newOwner) {
        throw new Error('Novo owner não encontrado');
      }

      // Verificar se novo owner tem role adequado
      if (!['pmo_admin', 'project_manager'].includes(newOwner.role)) {
        throw new Error('Novo owner deve ser PMO Admin ou Project Manager');
      }

      const updatedPortfolio = await this.portfolioRepository.update(id, {
        ownerId: newOwnerId
      });

      return {
        success: true,
        message: `Ownership transferido para ${newOwner.name}`,
        data: updatedPortfolio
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
   * Validar dados de portfólio
   * @param {Object} portfolioData - Dados para validar
   * @param {boolean} isUpdate - Se é uma atualização
   * @returns {Object} - Resultado da validação
   */
  validatePortfolioData(portfolioData, isUpdate = false) {
    try {
      const validation = isUpdate ? updatePortfolioValidation : createPortfolioValidation;
      const { error, value } = validation.validate(portfolioData);

      return {
        success: !error,
        message: error ? error.details[0].message : 'Dados válidos',
        data: error ? null : value
      };
    } catch (error) {
      return {
        success: false,
        message: 'Erro na validação dos dados',
        data: null
      };
    }
  }
}

module.exports = PortfolioService;
const BaseService = require('./BaseService');
const { UserRepository } = require('../Repositories');
const { createUserValidation, updateUserValidation } = require('../Models/User');

class UserService extends BaseService {
  constructor() {
    super();
    this.userRepository = new UserRepository();
  }

  /**
   * Criar novo usuário com validações completas
   * @param {Object} userData - Dados do usuário
   * @returns {Promise<Object>} - Usuário criado
   */
  async createUser(userData) {
    try {
      // Validar dados de entrada
      const { error, value } = createUserValidation.validate(userData);
      if (error) {
        throw new Error(`Dados inválidos: ${error.details[0].message}`);
      }

      // Verificar se já existe username ou email
      const [existingUsername, existingEmail] = await Promise.all([
        this.userRepository.usernameExists(value.username),
        this.userRepository.emailExists(value.email)
      ]);

      if (existingUsername) {
        throw new Error('Username já está em uso');
      }

      if (existingEmail) {
        throw new Error('Email já está em uso');
      }

      // Criar usuário
      const newUser = await this.userRepository.create(value);

      return {
        success: true,
        message: 'Usuário criado com sucesso',
        data: newUser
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
   * Buscar usuário por ID
   * @param {string} id - ID do usuário
   * @returns {Promise<Object>} - Resultado da busca
   */
  async getUserById(id) {
    try {
      if (!id) {
        throw new Error('ID do usuário é obrigatório');
      }

      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new Error('Usuário não encontrado');
      }

      return {
        success: true,
        message: 'Usuário encontrado',
        data: user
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
   * Buscar usuários com filtros e paginação
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Lista de usuários
   */
  async getUsers(filters = {}, options = {}) {
    try {
      const result = await this.userRepository.findAllWithFilters(filters, options);

      return {
        success: true,
        message: 'Usuários encontrados',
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
   * Atualizar usuário
   * @param {string} id - ID do usuário
   * @param {Object} updateData - Dados para atualização
   * @returns {Promise<Object>} - Usuário atualizado
   */
  async updateUser(id, updateData) {
    try {
      if (!id) {
        throw new Error('ID do usuário é obrigatório');
      }

      // Validar dados de entrada
      const { error, value } = updateUserValidation.validate(updateData);
      if (error) {
        throw new Error(`Dados inválidos: ${error.details[0].message}`);
      }

      // Verificar se usuário existe
      const existingUser = await this.userRepository.findById(id);
      if (!existingUser) {
        throw new Error('Usuário não encontrado');
      }

      // Verificar duplicatas apenas se os campos foram alterados
      if (value.username && value.username !== existingUser.username) {
        const usernameExists = await this.userRepository.usernameExists(value.username, id);
        if (usernameExists) {
          throw new Error('Username já está em uso');
        }
      }

      if (value.email && value.email !== existingUser.email) {
        const emailExists = await this.userRepository.emailExists(value.email, id);
        if (emailExists) {
          throw new Error('Email já está em uso');
        }
      }

      const updatedUser = await this.userRepository.update(id, value);

      return {
        success: true,
        message: 'Usuário atualizado com sucesso',
        data: updatedUser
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
   * Deletar usuário (soft delete)
   * @param {string} id - ID do usuário
   * @returns {Promise<Object>} - Resultado da operação
   */
  async deleteUser(id) {
    try {
      if (!id) {
        throw new Error('ID do usuário é obrigatório');
      }

      // Verificar se usuário existe
      const existingUser = await this.userRepository.findById(id);
      if (!existingUser) {
        throw new Error('Usuário não encontrado');
      }

      // TODO: Verificar se usuário tem projetos/portfólios ativos
      // Por enquanto, permitir exclusão

      const deleted = await this.userRepository.delete(id);

      return {
        success: deleted,
        message: deleted ? 'Usuário deletado com sucesso' : 'Erro ao deletar usuário',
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
   * Autenticar usuário
   * @param {string} emailOrUsername - Email ou username
   * @param {string} password - Senha do usuário
   * @returns {Promise<Object>} - Resultado da autenticação
   */
  async authenticateUser(emailOrUsername, password) {
    try {
      if (!emailOrUsername || !password) {
        throw new Error('Email/username e senha são obrigatórios');
      }

      // Buscar usuário com passwordHash
      const user = await this.userRepository.findForAuthentication(emailOrUsername);
      if (!user) {
        throw new Error('Credenciais inválidas');
      }

      // Verificar senha
      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        throw new Error('Credenciais inválidas');
      }

      // Retornar dados seguros do usuário
      const safeUser = user.toSafeObject();

      return {
        success: true,
        message: 'Autenticação realizada com sucesso',
        data: safeUser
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
   * Alterar senha do usuário
   * @param {string} id - ID do usuário
   * @param {string} currentPassword - Senha atual
   * @param {string} newPassword - Nova senha
   * @returns {Promise<Object>} - Resultado da operação
   */
  async changePassword(id, currentPassword, newPassword) {
    try {
      if (!id || !currentPassword || !newPassword) {
        throw new Error('Todos os campos são obrigatórios');
      }

      // Buscar usuário com senha para verificação
      const user = await this.userRepository.model
        .findById(id)
        .select('+passwordHash')
        .notDeleted();

      if (!user) {
        throw new Error('Usuário não encontrado');
      }

      // Verificar senha atual
      const isCurrentPasswordValid = await user.comparePassword(currentPassword);
      if (!isCurrentPasswordValid) {
        throw new Error('Senha atual inválida');
      }

      // Validar nova senha
      const passwordValidation = createUserValidation.extract('password');
      const { error } = passwordValidation.validate(newPassword);
      if (error) {
        throw new Error(`Nova senha inválida: ${error.details[0].message}`);
      }

      // Atualizar senha
      const updated = await this.userRepository.updatePassword(id, newPassword);

      return {
        success: updated,
        message: updated ? 'Senha alterada com sucesso' : 'Erro ao alterar senha',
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
   * Buscar usuários por role
   * @param {string} role - Role dos usuários
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Lista de usuários
   */
  async getUsersByRole(role, options = {}) {
    try {
      const validRoles = ['pmo_admin', 'project_manager', 'guest'];
      if (!validRoles.includes(role)) {
        throw new Error('Role inválido');
      }

      const users = await this.userRepository.findByRole(role, options);

      return {
        success: true,
        message: `Usuários com role ${role} encontrados`,
        data: users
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
   * Obter estatísticas de usuários
   * @returns {Promise<Object>} - Estatísticas por role
   */
  async getUserStatistics() {
    try {
      const stats = await this.userRepository.countByRole();

      return {
        success: true,
        message: 'Estatísticas obtidas com sucesso',
        data: {
          total: Object.values(stats).reduce((acc, count) => acc + count, 0),
          byRole: stats
        }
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
   * Verificar se usuário tem permissão para ação
   * @param {string} userId - ID do usuário
   * @param {string} action - Ação a ser verificada
   * @param {string} targetRole - Role do usuário alvo (opcional)
   * @returns {Promise<Object>} - Resultado da verificação
   */
  async hasPermission(userId, action, targetRole = null) {
    try {
      const user = await this.userRepository.findById(userId);
      if (!user) {
        throw new Error('Usuário não encontrado');
      }

      let hasPermission = false;

      switch (action) {
      case 'create_user':
      case 'delete_user':
      case 'view_all_users':
        hasPermission = user.role === 'pmo_admin';
        break;
        
      case 'update_user':
        // PMO admin pode editar qualquer usuário
        // Outros usuários podem editar apenas a si mesmos
        hasPermission = user.role === 'pmo_admin';
        break;

      case 'manage_portfolio':
        hasPermission = ['pmo_admin', 'project_manager'].includes(user.role);
        break;

      case 'view_projects':
        hasPermission = true; // Todos podem ver projetos (RBAC será aplicado no nível do projeto)
        break;

      default:
        hasPermission = false;
      }

      return {
        success: true,
        message: 'Verificação de permissão realizada',
        data: { hasPermission, userRole: user.role }
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: { hasPermission: false, userRole: null }
      };
    }
  }
}

module.exports = UserService;
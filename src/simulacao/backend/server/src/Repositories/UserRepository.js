const BaseRepository = require('./BaseRepository');
const { User } = require('../Models/User');

class UserRepository extends BaseRepository {
  constructor() {
    super(User);
  }

  /**
   * Buscar usuário por ID
   * @param {string} id - ID do usuário
   * @returns {Promise<Object|null>} - Usuário encontrado
   */
  async findById(id) {
    try {
      const user = await this.model
        .findById(id)
        .notDeleted()
        .lean()
        .exec();

      return user ? user : null;
    } catch (error) {
      throw new Error(`Erro ao buscar usuário por ID: ${error.message}`);
    }
  }

  /**
   * Buscar todos os usuários
   * @param {Object} filter - Filtros de busca
   * @returns {Promise<Array>} - Lista de usuários
   */
  async findAll(filter = {}) {
    try {
      return await this.model
        .find(filter)
        .notDeleted()
        .sort({ createdAt: -1 })
        .lean()
        .exec();
    } catch (error) {
      throw new Error(`Erro ao buscar usuários: ${error.message}`);
    }
  }

  /**
   * Buscar usuário por username
   * @param {string} username - Username do usuário
   * @returns {Promise<Object|null>} - Usuário encontrado ou null
   */
  async findByUsername(username) {
    try {
      return await this.model
        .findOne({ username })
        .notDeleted()
        .lean()
        .exec();
    } catch (error) {
      throw new Error(`Erro ao buscar usuário por username: ${error.message}`);
    }
  }

  /**
   * Buscar usuário por email
   * @param {string} email - Email do usuário
   * @returns {Promise<Object|null>} - Usuário encontrado ou null
   */
  async findByEmail(email) {
    try {
      return await this.model
        .findOne({ email })
        .notDeleted()
        .lean()
        .exec();
    } catch (error) {
      throw new Error(`Erro ao buscar usuário por email: ${error.message}`);
    }
  }

  /**
   * Buscar usuário para autenticação (inclui passwordHash)
   * @param {string} emailOrUsername - Email ou username
   * @returns {Promise<Object|null>} - Usuário com passwordHash ou null
   */
  async findForAuthentication(emailOrUsername) {
    try {
      const query = {
        $or: [
          { email: emailOrUsername.toLowerCase() },
          { username: emailOrUsername }
        ]
      };

      return await this.model
        .findOne(query)
        .select('+passwordHash') // Incluir passwordHash explicitamente
        .notDeleted()
        .exec();
    } catch (error) {
      throw new Error(`Erro ao buscar usuário para autenticação: ${error.message}`);
    }
  }

  /**
   * Buscar usuários por role
   * @param {string} role - Role do usuário
   * @param {Object} options - Opções de paginação e ordenação
   * @returns {Promise<Array>} - Lista de usuários
   */
  async findByRole(role, options = {}) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1 } = options;
      const skip = (page - 1) * limit;

      return await this.model
        .find({ role })
        .notDeleted()
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec();
    } catch (error) {
      throw new Error(`Erro ao buscar usuários por role: ${error.message}`);
    }
  }

  /**
   * Verificar se username já existe
   * @param {string} username - Username a verificar
   * @param {string} excludeId - ID do usuário a excluir da busca
   * @returns {Promise<boolean>} - True se existe
   */
  async usernameExists(username, excludeId = null) {
    try {
      const query = { username };
      if (excludeId) {
        query._id = { $ne: excludeId };
      }

      const count = await this.model
        .countDocuments(query)
        .where({ deletedAt: null });
      
      return count > 0;
    } catch (error) {
      throw new Error(`Erro ao verificar username: ${error.message}`);
    }
  }

  /**
   * Verificar se email já existe
   * @param {string} email - Email a verificar
   * @param {string} excludeId - ID do usuário a excluir da busca
   * @returns {Promise<boolean>} - True se existe
   */
  async emailExists(email, excludeId = null) {
    try {
      const query = { email: email.toLowerCase() };
      if (excludeId) {
        query._id = { $ne: excludeId };
      }

      const count = await this.model
        .countDocuments(query)
        .where({ deletedAt: null });
      
      return count > 0;
    } catch (error) {
      throw new Error(`Erro ao verificar email: ${error.message}`);
    }
  }

  /**
   * Contar usuários por role
   * @returns {Promise<Object>} - Contadores por role
   */
  async countByRole() {
    try {
      const result = await this.model.aggregate([
        { $match: { deletedAt: null } },
        { 
          $group: { 
            _id: '$role', 
            count: { $sum: 1 } 
          } 
        },
        {
          $project: {
            role: '$_id',
            count: 1,
            _id: 0
          }
        }
      ]);

      // Converter array para objeto
      const counts = { 
        'pmo_admin': 0, 
        'project_manager': 0, 
        'guest': 0 
      };
      result.forEach(item => {
        counts[item.role] = item.count;
      });

      return counts;
    } catch (error) {
      throw new Error(`Erro ao contar usuários por role: ${error.message}`);
    }
  }

  /**
   * Criar novo usuário
   * @param {Object} userData - Dados do usuário
   * @returns {Promise<Object>} - Usuário criado
   */
  async create(userData) {
    try {
      // Verificar duplicatas antes de criar
      if (await this.usernameExists(userData.username)) {
        throw new Error('Username já existe');
      }

      if (await this.emailExists(userData.email)) {
        throw new Error('Email já está em uso');
      }

      // Renomear password para passwordHash
      if (userData.password) {
        userData.passwordHash = userData.password;
        delete userData.password;
      }

      const user = new this.model(userData);
      const savedUser = await user.save();
      
      // Retornar sem passwordHash
      return savedUser.toSafeObject();
    } catch (error) {
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new Error(`${field} já existe`);
      }
      throw new Error(`Erro ao criar usuário: ${error.message}`);
    }
  }

  /**
   * Atualizar usuário (sobrescreve método base para validações específicas)
   * @param {string} id - ID do usuário
   * @param {Object} updateData - Dados para atualização
   * @returns {Promise<Object>} - Usuário atualizado
   */
  async update(id, updateData) {
    try {
      // Verificar duplicatas se username foi alterado
      if (updateData.username && await this.usernameExists(updateData.username, id)) {
        throw new Error('Username já existe');
      }

      // Verificar duplicatas se email foi alterado
      if (updateData.email && await this.emailExists(updateData.email, id)) {
        throw new Error('Email já está em uso');
      }

      // Não permitir atualização direta de password via update
      if (updateData.password || updateData.passwordHash) {
        throw new Error('Use updatePassword() para alterar senhas');
      }

      const updatedUser = await this.model
        .findByIdAndUpdate(
          id,
          { ...updateData, updatedAt: new Date() },
          { new: true, runValidators: true }
        )
        .notDeleted();

      if (!updatedUser) {
        throw new Error('Usuário não encontrado');
      }

      return updatedUser.toSafeObject();
    } catch (error) {
      if (error.code === 11000) {
        const field = Object.keys(error.keyPattern)[0];
        throw new Error(`${field} já existe`);
      }
      throw new Error(`Erro ao atualizar usuário: ${error.message}`);
    }
  }

  /**
   * Atualizar senha do usuário
   * @param {string} id - ID do usuário
   * @param {string} newPassword - Nova senha
   * @returns {Promise<boolean>} - True se atualizado com sucesso
   */
  async updatePassword(id, newPassword) {
    try {
      const user = await this.model.findById(id).notDeleted();
      if (!user) {
        throw new Error('Usuário não encontrado');
      }

      user.passwordHash = newPassword; // Middleware irá fazer hash automaticamente
      await user.save();

      return true;
    } catch (error) {
      throw new Error(`Erro ao atualizar senha: ${error.message}`);
    }
  }

  /**
   * Buscar usuários ativos (não deletados) com filtros
   * @param {Object} filters - Filtros de busca
   * @param {Object} options - Opções de paginação
   * @returns {Promise<Object>} - Resultado com dados e metadados
   */
  async findAllWithFilters(filters = {}, options = {}) {
    try {
      const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1 } = options;
      const skip = (page - 1) * limit;

      // Construir query de filtros
      const query = { deletedAt: null };
      
      if (filters.role) {
        query.role = filters.role;
      }

      if (filters.search) {
        query.$or = [
          { name: { $regex: filters.search, $options: 'i' } },
          { username: { $regex: filters.search, $options: 'i' } },
          { email: { $regex: filters.search, $options: 'i' } }
        ];
      }

      // Executar queries em paralelo
      const [users, total] = await Promise.all([
        this.model
          .find(query)
          .sort({ [sortBy]: sortOrder })
          .skip(skip)
          .limit(limit)
          .lean()
          .exec(),
        this.model.countDocuments(query)
      ]);

      return {
        data: users,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      };
    } catch (error) {
      throw new Error(`Erro ao buscar usuários: ${error.message}`);
    }
  }
}

module.exports = UserRepository;
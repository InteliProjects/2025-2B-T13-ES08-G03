// Base Repository Pattern
// Implements generic CRUD operations for MongoDB collections
// Will be extended by specific repositories (UserRepository, PortfolioRepository, ProjectRepository)

class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async findById(id) {
    // To be implemented
    throw new Error('Method findById must be implemented by subclass');
  }

  async findAll(filter = {}) {
    // To be implemented
    throw new Error('Method findAll must be implemented by subclass');
  }

  async create(data) {
    // To be implemented
    throw new Error('Method create must be implemented by subclass');
  }

  async update(id, data) {
    // To be implemented
    throw new Error('Method update must be implemented by subclass');
  }

  async delete(id) {
    // To be implemented
    throw new Error('Method delete must be implemented by subclass');
  }
}

module.exports = BaseRepository;
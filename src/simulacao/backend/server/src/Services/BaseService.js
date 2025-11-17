// Base Service Pattern
// Implements business logic layer
// Will be extended by specific services (UserService, PortfolioService, ProjectService)

class BaseService {
  constructor(repository) {
    this.repository = repository;
  }

  async getById(id) {
    // To be implemented with business logic validation
    throw new Error('Method getById must be implemented by subclass');
  }

  async getAll(filter = {}) {
    // To be implemented with business logic validation
    throw new Error('Method getAll must be implemented by subclass');
  }

  async create(data) {
    // To be implemented with business logic validation
    throw new Error('Method create must be implemented by subclass');
  }

  async update(id, data) {
    // To be implemented with business logic validation
    throw new Error('Method update must be implemented by subclass');
  }

  async delete(id) {
    // To be implemented with business logic validation
    throw new Error('Method delete must be implemented by subclass');
  }
}

module.exports = BaseService;
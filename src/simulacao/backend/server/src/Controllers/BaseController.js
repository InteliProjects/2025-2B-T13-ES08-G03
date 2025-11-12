// Base Controller Pattern
// Implements HTTP request/response handling
// Will be extended by specific controllers (UserController, PortfolioController, ProjectController)

class BaseController {
  constructor(service) {
    this.service = service;
  }

  // Standard response methods with proper HTTP status codes
  ok(res, data, message = 'Success', pagination = null) {
    const response = {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    };
    
    if (pagination) {
      response.pagination = pagination;
    }
    
    return res.status(200).json(response);
  }

  created(res, data, message = 'Created successfully') {
    return res.status(201).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  }

  badRequest(res, message = 'Bad Request', errors = null) {
    return res.status(400).json({
      success: false,
      message,
      errors,
      timestamp: new Date().toISOString()
    });
  }

  unauthorized(res, message = 'Unauthorized') {
    return res.status(401).json({
      success: false,
      message,
      timestamp: new Date().toISOString()
    });
  }

  forbidden(res, message = 'Forbidden') {
    return res.status(403).json({
      success: false,
      message,
      timestamp: new Date().toISOString()
    });
  }

  notFound(res, message = 'Not Found') {
    return res.status(404).json({
      success: false,
      message,
      timestamp: new Date().toISOString()
    });
  }

  internalError(res, message = 'Internal Server Error') {
    return res.status(500).json({
      success: false,
      message,
      timestamp: new Date().toISOString()
    });
  }

  // Standard response format (legacy method)
  sendSuccessResponse(res, data, message = 'Success', statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  }

  sendErrorResponse(res, message = 'Internal Server Error', statusCode = 500, errors = null) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
      timestamp: new Date().toISOString()
    });
  }

  // Generic CRUD methods to be implemented by subclasses
  async getAll(req, res) {
    throw new Error('Method getAll must be implemented by subclass');
  }

  async getById(req, res) {
    throw new Error('Method getById must be implemented by subclass');
  }

  async create(req, res) {
    throw new Error('Method create must be implemented by subclass');
  }

  async update(req, res) {
    throw new Error('Method update must be implemented by subclass');
  }

  async delete(req, res) {
    throw new Error('Method delete must be implemented by subclass');
  }
}

module.exports = BaseController;
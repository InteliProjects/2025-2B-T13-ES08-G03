// Utility functions for common operations
// Following memory bank standards: camelCase naming, helper functions

const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

const validateObjectId = (id) => {
  const mongoose = require('mongoose');
  return mongoose.Types.ObjectId.isValid(id);
};

const sanitizeObject = (obj) => {
  const sanitized = { ...obj };
  delete sanitized.password;
  delete sanitized.passwordHash;
  delete sanitized.__v;
  return sanitized;
};

const formatDateForResponse = (date) => {
  return date ? new Date(date).toISOString() : null;
};

const createPaginationInfo = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page: parseInt(page),
    limit: parseInt(limit),
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };
};

module.exports = {
  generateId,
  validateObjectId,
  sanitizeObject,
  formatDateForResponse,
  createPaginationInfo
};
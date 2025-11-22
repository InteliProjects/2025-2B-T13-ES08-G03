/**
 * Centralized Models Export
 * PMO Estação da Luz - Backend Server
 * 
 * Este arquivo centraliza todas as importações dos models
 * para facilitar o uso em outros módulos do sistema.
 */

const { User, createUserValidation, updateUserValidation } = require('./User');
const { Portfolio, createPortfolioValidation, updatePortfolioValidation } = require('./Portfolio');
const { Project, createProjectValidation, updateProjectValidation } = require('./Project');

module.exports = {
  // Models
  User,
  Portfolio,
  Project,
  
  // Validation Schemas
  createUserValidation,
  updateUserValidation,
  createPortfolioValidation,
  updatePortfolioValidation,
  createProjectValidation,
  updateProjectValidation
};
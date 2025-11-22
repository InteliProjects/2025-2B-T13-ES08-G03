/**
 * Centralized Controllers Export
 * PMO Estação da Luz - Backend Server
 * 
 * Este arquivo centraliza todas as importações dos controllers
 * para facilitar o uso em outros módulos do sistema.
 */

const BaseController = require('./BaseController');
const UserController = require('./UserController');
const PortfolioController = require('./PortfolioController');
const ProjectController = require('./ProjectController');
const DocumentController = require('./DocumentController');

module.exports = {
  BaseController,
  UserController,
  PortfolioController,
  ProjectController,
  DocumentController
};
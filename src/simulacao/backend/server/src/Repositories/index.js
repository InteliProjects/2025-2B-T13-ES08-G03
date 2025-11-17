/**
 * Centralized Repositories Export
 * PMO Estação da Luz - Backend Server
 * 
 * Este arquivo centraliza todas as importações dos repositories
 * para facilitar o uso em outros módulos do sistema.
 */

const BaseRepository = require('./BaseRepository');
const UserRepository = require('./UserRepository');
const PortfolioRepository = require('./PortfolioRepository');
const ProjectRepository = require('./ProjectRepository');

module.exports = {
  BaseRepository,
  UserRepository,
  PortfolioRepository,
  ProjectRepository
};
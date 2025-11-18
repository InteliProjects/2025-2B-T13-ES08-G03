/**
 * Centralized Services Export
 * PMO Estação da Luz - Backend Server
 * 
 * Este arquivo centraliza todas as importações dos services
 * para facilitar o uso em outros módulos do sistema.
 */

const BaseService = require('./BaseService');
const UserService = require('./UserService');
const PortfolioService = require('./PortfolioService');
const ProjectService = require('./ProjectService');
const FileService = require('./FileService');
const RedisService = require('./RedisService');
const AuditService = require('./AuditService');

module.exports = {
  BaseService,
  UserService,
  PortfolioService,
  ProjectService,
  FileService,
  RedisService,
  AuditService
};
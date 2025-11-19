const BaseController = require('./BaseController');
const { FileService, ProjectService } = require('../Services');

class DocumentController extends BaseController {
  constructor() {
    super();
    this.fileService = new FileService();
    this.projectService = new ProjectService();
    
    // Bind methods
    this.uploadDocument = this.uploadDocument.bind(this);
    this.listDocuments = this.listDocuments.bind(this);
    this.downloadDocument = this.downloadDocument.bind(this);
    this.deleteDocument = this.deleteDocument.bind(this);
  }

  /**
   * POST /api/projects/:id/documents
   * Upload de documento para um projeto
   */
  async uploadDocument(req, res) {
    try {
      const { id: projectId } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];

      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }

      // Verificar se o arquivo foi enviado
      if (!req.file) {
        return this.badRequest(res, 'Nenhum arquivo foi enviado');
      }

      // Verificar se o projeto existe e usuário tem acesso
      const projectResult = await this.projectService.getProjectById(projectId, userId, userRole);
      if (!projectResult.success) {
        if (projectResult.message.includes('não encontrado') || projectResult.message.includes('permissão')) {
          return this.notFound(res, 'Projeto não encontrado ou sem permissão');
        }
        return this.badRequest(res, projectResult.message);
      }

      // Fazer upload do arquivo
      const uploadResult = await this.fileService.uploadProjectFile(
        projectId,
        req.file.originalname,
        req.file.buffer,
        req.file.mimetype
      );

      if (uploadResult.success) {
        return this.created(res, uploadResult.data, uploadResult.message);
      }

      return this.badRequest(res, uploadResult.message);
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      return this.internalError(res, 'Erro interno ao fazer upload do arquivo');
    }
  }

  /**
   * GET /api/projects/:id/documents
   * Listar documentos de um projeto
   */
  async listDocuments(req, res) {
    try {
      const { id: projectId } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];

      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }

      // Verificar se o projeto existe e usuário tem acesso
      const projectResult = await this.projectService.getProjectById(projectId, userId, userRole);
      if (!projectResult.success) {
        if (projectResult.message.includes('não encontrado') || projectResult.message.includes('permissão')) {
          return this.notFound(res, 'Projeto não encontrado ou sem permissão');
        }
        return this.badRequest(res, projectResult.message);
      }

      // Listar arquivos
      const listResult = await this.fileService.listProjectFiles(projectId);

      if (listResult.success) {
        return this.ok(res, listResult.data, listResult.message);
      }

      return this.badRequest(res, listResult.message);
    } catch (error) {
      console.error('Erro ao listar documentos:', error);
      return this.internalError(res, 'Erro interno ao listar documentos');
    }
  }

  /**
   * GET /api/projects/:id/documents/:fileName/download
   * Download de um documento
   */
  async downloadDocument(req, res) {
    try {
      const { id: projectId, fileName } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];

      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }

      // Verificar se o projeto existe e usuário tem acesso
      const projectResult = await this.projectService.getProjectById(projectId, userId, userRole);
      if (!projectResult.success) {
        if (projectResult.message.includes('não encontrado') || projectResult.message.includes('permissão')) {
          return this.notFound(res, 'Projeto não encontrado ou sem permissão');
        }
        return this.badRequest(res, projectResult.message);
      }

      // Fazer download
      const downloadResult = await this.fileService.downloadProjectFile(projectId, fileName);

      if (!downloadResult.success) {
        return this.notFound(res, downloadResult.message || 'Arquivo não encontrado');
      }

      const safeName = downloadResult.originalName || fileName;
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
      res.setHeader('Content-Type', downloadResult.contentType || 'application/octet-stream');
      res.setHeader('Content-Length', downloadResult.data.length);
      res.send(downloadResult.data);
    } catch (error) {
      console.error('Erro ao fazer download:', error);
      return this.internalError(res, 'Erro interno ao fazer download do arquivo');
    }
  }

  /**
   * DELETE /api/projects/:id/documents/:fileName
   * Deletar um documento
   */
  async deleteDocument(req, res) {
    try {
      const { id: projectId, fileName } = req.params;
      const userId = req.user?.id || req.headers['x-user-id'];
      const userRole = req.user?.role || req.headers['x-user-role'];

      if (!userId || !userRole) {
        return this.unauthorized(res, 'Autenticação obrigatória');
      }

      // Verificar se o projeto existe e usuário tem acesso
      const projectResult = await this.projectService.getProjectById(projectId, userId, userRole);
      if (!projectResult.success) {
        if (projectResult.message.includes('não encontrado') || projectResult.message.includes('permissão')) {
          return this.notFound(res, 'Projeto não encontrado ou sem permissão');
        }
        return this.badRequest(res, projectResult.message);
      }

      // Verificar se usuário tem permissão para deletar (apenas manager ou admin)
      if (!['pmo_admin', 'project_manager'].includes(userRole)) {
        return this.forbidden(res, 'Apenas managers e admins podem deletar documentos');
      }

      // Deletar arquivo
      const deleteResult = await this.fileService.deleteProjectFile(projectId, fileName);

      if (deleteResult.success) {
        return this.ok(res, null, deleteResult.message);
      }

      return this.badRequest(res, deleteResult.message);
    } catch (error) {
      console.error('Erro ao deletar documento:', error);
      return this.internalError(res, 'Erro interno ao deletar documento');
    }
  }
}

module.exports = DocumentController;

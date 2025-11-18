const { 
  uploadFile, 
  downloadFile, 
  listProjectFiles, 
  deleteFile,
  createProjectPath 
} = require('../Infrastructure/minio');

class FileService {
  constructor() {
    // Tipos de arquivo permitidos
    this.allowedMimeTypes = {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
      'application/vnd.ms-excel': '.xls',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
      'application/msword': '.doc',
      'application/pdf': '.pdf'
    };

    // Tamanho máximo: 10MB
    this.maxFileSize = 10 * 1024 * 1024; // 10MB em bytes
  }

  /**
   * Validar tipo de arquivo
   * @param {string} mimeType - MIME type do arquivo
   * @returns {boolean} - Se o tipo é permitido
   */
  isValidFileType(mimeType) {
    return Object.keys(this.allowedMimeTypes).includes(mimeType);
  }

  /**
   * Validar tamanho do arquivo
   * @param {number} size - Tamanho em bytes
   * @returns {boolean} - Se o tamanho é válido
   */
  isValidFileSize(size) {
    return size > 0 && size <= this.maxFileSize;
  }

  /**
   * Obter extensão do arquivo baseado no MIME type
   * @param {string} mimeType - MIME type
   * @returns {string} - Extensão do arquivo
   */
  getFileExtension(mimeType) {
    return this.allowedMimeTypes[mimeType] || '';
  }

  /**
   * Upload de arquivo para um projeto
   * @param {string} projectId - ID do projeto
   * @param {string} fileName - Nome original do arquivo
   * @param {Buffer} fileBuffer - Buffer do arquivo
   * @param {string} mimeType - MIME type do arquivo
   * @returns {Promise<Object>} - Resultado do upload
   */
  async uploadProjectFile(projectId, fileName, fileBuffer, mimeType) {
    try {
      // Validar tipo de arquivo
      if (!this.isValidFileType(mimeType)) {
        throw new Error(`Tipo de arquivo não permitido. Tipos permitidos: .xlsx, .docx, .pdf`);
      }

      // Validar tamanho
      if (!this.isValidFileSize(fileBuffer.length)) {
        throw new Error(`Arquivo muito grande. Tamanho máximo: ${this.maxFileSize / 1024 / 1024}MB`);
      }

      // Sanitizar nome do arquivo (remover caracteres especiais)
      const sanitizedFileName = this.sanitizeFileName(fileName);
      
      // Adicionar timestamp para evitar conflitos
      const timestamp = Date.now();
      const extension = this.getFileExtension(mimeType);
      const finalFileName = `${timestamp}_${sanitizedFileName}${extension}`;

      // Fazer upload
      const result = await uploadFile(projectId, finalFileName, fileBuffer, mimeType);

      return {
        success: true,
        message: 'Arquivo enviado com sucesso',
        data: {
          fileName: finalFileName,
          originalName: fileName,
          size: fileBuffer.length,
          mimeType,
          path: result.path,
          uploadedAt: new Date()
        }
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Listar arquivos de um projeto
   * @param {string} projectId - ID do projeto
   * @returns {Promise<Object>} - Lista de arquivos
   */
  async listProjectFiles(projectId) {
    try {
      const files = await listProjectFiles(projectId);

      return {
        success: true,
        message: 'Arquivos listados com sucesso',
        data: files.map(file => ({
          name: file.name,
          size: file.size,
          lastModified: file.lastModified,
          etag: file.etag
        }))
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        data: null
      };
    }
  }

  /**
   * Download de arquivo
   * @param {string} projectId - ID do projeto
   * @param {string} fileName - Nome do arquivo
   * @returns {Promise<Stream>} - Stream do arquivo
   */
  async downloadProjectFile(projectId, fileName) {
    try {
      const stream = await downloadFile(projectId, fileName);
      return {
        success: true,
        stream,
        fileName
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        stream: null
      };
    }
  }

  /**
   * Deletar arquivo
   * @param {string} projectId - ID do projeto
   * @param {string} fileName - Nome do arquivo
   * @returns {Promise<Object>} - Resultado da deleção
   */
  async deleteProjectFile(projectId, fileName) {
    try {
      await deleteFile(projectId, fileName);

      return {
        success: true,
        message: 'Arquivo deletado com sucesso'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  /**
   * Criar path para projeto (chamado automaticamente ao criar projeto)
   * @param {string} projectId - ID do projeto
   * @returns {Promise<Object>} - Resultado
   */
  async createProjectPath(projectId) {
    try {
      await createProjectPath(projectId);

      return {
        success: true,
        message: 'Path do projeto criado com sucesso'
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  /**
   * Sanitizar nome do arquivo (remover caracteres especiais)
   * @param {string} fileName - Nome original
   * @returns {string} - Nome sanitizado
   */
  sanitizeFileName(fileName) {
    // Remover extensão temporariamente
    const nameWithoutExt = fileName.replace(/\.[^/.]+$/, '');
    
    // Remover caracteres especiais e espaços, substituir por underscore
    const sanitized = nameWithoutExt
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .substring(0, 100); // Limitar tamanho

    return sanitized || 'arquivo';
  }
}

module.exports = FileService;


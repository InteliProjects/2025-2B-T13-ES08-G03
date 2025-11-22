const { 
  uploadFile, 
  downloadFile, 
  listProjectFiles, 
  deleteFile,
  createProjectPath 
} = require('../Infrastructure/minio');
const EncryptionService = require('./EncryptionService');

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
    this.encryptionService = new EncryptionService();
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

      const { encrypted, iv, authTag } = this.encryptionService.encryptBuffer(fileBuffer);

      const encryptionMetadata = {
        'X-Amz-Meta-Iv': iv,
        'X-Amz-Meta-Auth-Tag': authTag,
        'X-Amz-Meta-Encrypted': 'true',
        'X-Amz-Meta-Original-Name': Buffer.from(fileName).toString('base64')
      };

      // Fazer upload
      const result = await uploadFile(
        projectId,
        finalFileName,
        encrypted,
        mimeType,
        encryptionMetadata
      );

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
      const { stream, metaData, contentType } = await downloadFile(projectId, fileName);
      const fileBuffer = await this.streamToBuffer(stream);
      const normalizedMetadata = this.normalizeMetadata(metaData);

      let finalBuffer = fileBuffer;
      if (this.getMetaValue(normalizedMetadata, 'encrypted') === 'true') {
        const iv = this.getMetaValue(normalizedMetadata, 'iv');
        const authTag = this.getMetaValue(normalizedMetadata, 'auth-tag');

        if (!iv || !authTag) {
          throw new Error('Metadados de criptografia ausentes para este arquivo');
        }

        finalBuffer = this.encryptionService.decryptBuffer(fileBuffer, iv, authTag);
      }

      const originalName = this.decodeOriginalName(
        this.getMetaValue(normalizedMetadata, 'original-name'),
        fileName
      );

      return {
        success: true,
        data: finalBuffer,
        fileName,
        originalName,
        contentType: contentType || 'application/octet-stream'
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

  normalizeMetadata(metaData = {}) {
    return Object.entries(metaData).reduce((acc, [key, value]) => {
      const lowerKey = key.toLowerCase();
      acc[lowerKey] = value;

      if (lowerKey.startsWith('x-amz-meta-')) {
        const shortKey = lowerKey.replace('x-amz-meta-', '');
        acc[shortKey] = value;
      } else {
        acc[`x-amz-meta-${lowerKey}`] = value;
      }

      return acc;
    }, {});
  }

  getMetaValue(metaData, key) {
    return metaData[key] || metaData[`x-amz-meta-${key}`];
  }

  decodeOriginalName(encodedName, fallback) {
    if (!encodedName) {
      return fallback;
    }

    try {
      return Buffer.from(encodedName, 'base64').toString('utf8') || fallback;
    } catch (error) {
      return fallback;
    }
  }

  async streamToBuffer(stream) {
    return new Promise((resolve, reject) => {
      const chunks = [];
      stream.on('data', chunk => chunks.push(chunk));
      stream.on('end', () => resolve(Buffer.concat(chunks)));
      stream.on('error', reject);
    });
  }
}

module.exports = FileService;

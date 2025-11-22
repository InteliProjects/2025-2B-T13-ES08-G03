const crypto = require('crypto');
const config = require('../Infrastructure/config');

/**
 * Serviço responsável por criptografar e descriptografar arquivos armazenados.
 * Utiliza AES-256-GCM com IV de 96 bits e autenticação embutida.
 */
class EncryptionService {
  constructor() {
    this.algorithm = config.encryption?.algorithm || 'aes-256-gcm';
    this.ivLength = config.encryption?.ivLength || 12; // 96 bits recomendados para GCM
    this.key = this.generateKeyBuffer(config.encryption?.keyMaterial);
  }

  /**
   * Normaliza a chave definida no .env em um buffer de 32 bytes.
   * Para ambientes de desenvolvimento, uma chave padrão é utilizada,
   * mas recomenda-se fortemente definir FILE_ENCRYPTION_KEY.
   */
  generateKeyBuffer(rawKey) {
    if (!rawKey) {
      throw new Error('FILE_ENCRYPTION_KEY não configurada. Defina a variável de ambiente antes de iniciar o servidor.');
    }

    return crypto.createHash('sha256').update(rawKey).digest();
  }

  /**
   * Criptografa um buffer inteiro utilizando AES-256-GCM.
   * Retorna o buffer criptografado e os metadados necessários.
   */
  encryptBuffer(buffer) {
    const iv = crypto.randomBytes(this.ivLength);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const authTag = cipher.getAuthTag();

    return {
      encrypted,
      iv: iv.toString('base64'),
      authTag: authTag.toString('base64')
    };
  }

  /**
   * Cria um stream de descriptografia para ser encadeado com o stream original.
   */
  createDecryptStream(ivBase64, authTagBase64) {
    const decipher = crypto.createDecipheriv(
      this.algorithm,
      this.key,
      Buffer.from(ivBase64, 'base64')
    );
    decipher.setAuthTag(Buffer.from(authTagBase64, 'base64'));
    return decipher;
  }

  /**
   * Descriptografa um buffer inteiro utilizando os mesmos parâmetros do upload.
   */
  decryptBuffer(encryptedBuffer, ivBase64, authTagBase64) {
    const decipher = this.createDecryptStream(ivBase64, authTagBase64);
    return Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
  }
}

module.exports = EncryptionService;

describe('EncryptionService - Testes Unitários', () => {
  beforeEach(() => {
    jest.resetModules();
    process.env.FILE_ENCRYPTION_KEY = 'test-encryption-key-32-characters-long';
  });

  test('ENC-01: Deve criptografar e descriptografar um buffer com sucesso', () => {
    const EncryptionService = require('../../src/Services/EncryptionService');
    const encryptionService = new EncryptionService();
    const originalBuffer = Buffer.from('teste de criptografia');

    const { encrypted, iv, authTag } = encryptionService.encryptBuffer(originalBuffer);
    const decryptedBuffer = encryptionService.decryptBuffer(encrypted, iv, authTag);

    expect(decryptedBuffer).toEqual(originalBuffer);
    expect(decryptedBuffer.toString()).toBe('teste de criptografia');
  });

  test('ENC-02: Deve falhar na descriptografia com authTag inválido', () => {
    const EncryptionService = require('../../src/Services/EncryptionService');
    const encryptionService = new EncryptionService();
    const originalBuffer = Buffer.from('teste');
    const { encrypted, iv } = encryptionService.encryptBuffer(originalBuffer);
    const invalidAuthTag = Buffer.from('invalid-auth-tag-16b').toString('base64');

    expect(() => {
      encryptionService.decryptBuffer(encrypted, iv, invalidAuthTag);
    }).toThrow();
  });

  test('ENC-03: Deve falhar ao instanciar sem chave de criptografia', () => {
    delete process.env.FILE_ENCRYPTION_KEY;
    jest.resetModules();
    jest.doMock('../../src/Infrastructure/config', () => ({
      encryption: {
        algorithm: 'aes-256-gcm',
        ivLength: 12,
        keyMaterial: undefined
      }
    }));

    expect(() => {
      const EncryptionService = require('../../src/Services/EncryptionService');
      new EncryptionService();
    }).toThrow('FILE_ENCRYPTION_KEY não configurada');
  });
});

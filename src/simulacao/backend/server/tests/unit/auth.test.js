const { generateTokens, verifyToken } = require('../../src/Middleware/auth');

describe('Auth Middleware - Testes Unitários', () => {
  const baseUser = {
    _id: '507f1f77bcf86cd799439011',
    username: 'unit-user',
    email: 'unit@example.com',
    role: 'guest'
  };

  test('AUTH-01: Deve gerar tokens de acesso e atualização válidos', () => {
    const tokens = generateTokens(baseUser);

    expect(tokens).toHaveProperty('accessToken');
    expect(tokens).toHaveProperty('refreshToken');
    expect(tokens).toHaveProperty('expiresIn');

    const decoded = verifyToken(tokens.accessToken);
    expect(decoded.username).toBe(baseUser.username);
    expect(decoded.role).toBe(baseUser.role);
  });

  test('AUTH-02: Deve falhar ao verificar token inválido', () => {
    expect(() => verifyToken('invalid-token')).toThrow('Token inválido');
  });
});

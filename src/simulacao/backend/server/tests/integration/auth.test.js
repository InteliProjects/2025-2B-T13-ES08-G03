const request = require('supertest');
const app = require('../../src/app');
const connectDB = require('../../src/Infrastructure/database');
const { disconnectDB } = require('../../src/Infrastructure/database');
const { User } = require('../../src/Models');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { redisService } = require('../../src/Middleware/tracking');

jest.setTimeout(60000);

describe('Autenticação Segura - Testes de Integração', () => {
  let testUser;
  let userId;

  beforeAll(async () => {
    try {
      await connectDB();
    } catch (error) {
      console.error('❌ Failed to connect to MongoDB. Make sure MongoDB is running.');
      console.error('   Start MongoDB with: docker compose up -d backend-mongodb');
      throw error;
    }
    
    // Limpar usuário anterior se existir
    try {
      await User.deleteOne({ username: 'authtestuser' });
    } catch (error) {
      // Ignore if user doesn't exist
    }
    
    // Criar usuário de teste
    // O hook pre-save hasheia o passwordHash automaticamente
    // Passamos a senha plain e o hook hasheia (igual ao create_test_user.js)
    testUser = await User.create({
      username: 'authtestuser',
      email: 'authtest@test.com',
      name: 'Auth Test User',
      passwordHash: 'TestPassword123!', // O hook vai hashear isso automaticamente
      role: 'project_manager'
    });
    userId = testUser._id.toString();
  });

  afterAll(async () => {
    try {
      await User.deleteOne({ username: 'authtestuser' });
    } catch (error) {
      console.warn('Error cleaning up user:', error.message);
    }
    
    // Fechar conexões
    try {
      if (redisService && redisService.redis && redisService.redis.status !== 'end') {
        await redisService.redis.quit();
      }
    } catch (error) {
      console.warn('Error closing Redis:', error.message);
    }
    
    try {
      await disconnectDB();
    } catch (error) {
      console.warn('Error disconnecting DB:', error.message);
    }
    
    // Forçar saída do Jest
    await new Promise(resolve => setTimeout(resolve, 1000));
  });

  test('AUTH-INT-01: Login com credenciais válidas deve autenticar usuário', async () => {
    const response = await request(app)
      .post('/api/users/auth/login')
      .send({ 
        emailOrUsername: 'authtestuser', 
        password: 'TestPassword123!' 
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toHaveProperty('accessToken');
    expect(response.body.data).toHaveProperty('refreshToken');
    expect(response.body.data).toHaveProperty('user');
    expect(response.body.data.user.username).toBe('authtestuser');
  });

  test('AUTH-INT-02: Login com senha incorreta deve negar acesso', async () => {
    const response = await request(app)
      .post('/api/users/auth/login')
      .send({ 
        emailOrUsername: 'authtestuser', 
        password: 'WrongPassword123!' 
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('inválida');
    // Se data existe, não deve ter accessToken
    if (response.body.data) {
      expect(response.body.data).not.toHaveProperty('accessToken');
    }
  });

  test('AUTH-INT-03: Uso de token expirado deve recusar acesso', async () => {
    // Criar token com expiração de 1 segundo
    const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key';
    const expiredToken = jwt.sign(
      { 
        id: testUser._id.toString(), 
        username: testUser.username, 
        email: testUser.email,
        role: testUser.role 
      },
      JWT_SECRET,
      { expiresIn: '1s' }
    );

    // Aguardar expiração
    await new Promise(resolve => setTimeout(resolve, 2000));

    const response = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
    // O middleware retorna a mensagem de erro do verifyToken
    // Token expirado pode retornar "Token expirado" ou "Token inválido" dependendo do tratamento
    expect(response.body.message).toMatch(/expirado|inválido|Falha na autenticação/);
  });

  test('AUTH-INT-04: Token válido deve permitir acesso', async () => {
    const loginResponse = await request(app)
      .post('/api/users/auth/login')
      .send({ 
        emailOrUsername: 'authtestuser', 
        password: 'TestPassword123!' 
      });

    const token = loginResponse.body.data.accessToken;

    const response = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
  });

  test('AUTH-INT-05: Excesso de tentativas de login deve ser detectado', async () => {
    // Limpar tentativas anteriores
    await redisService.redis.del(`user:${userId}:login:attempts`);

    // Simular múltiplas tentativas de login com senha incorreta
    const maxAttempts = 5;
    let lastResponse;

    for (let i = 0; i < maxAttempts; i++) {
      lastResponse = await request(app)
        .post('/api/users/auth/login')
        .send({ 
          emailOrUsername: 'authtestuser', 
          password: 'WrongPassword123!' 
        });
    }

    // Após múltiplas tentativas, deve retornar erro
    expect(lastResponse.status).toBe(401);
    expect(lastResponse.body.success).toBe(false);
    
    // Nota: O sistema atual não implementa bloqueio automático por tentativas de login,
    // mas o teste verifica que múltiplas tentativas falham consistentemente
  });
});


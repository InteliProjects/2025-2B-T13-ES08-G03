const request = require('supertest');
const app = require('../../src/app');
const connectDB = require('../../src/Infrastructure/database');
const { disconnectDB } = require('../../src/Infrastructure/database');
const { User } = require('../../src/Models');

jest.setTimeout(30000);

describe('Disponibilidade e Resiliência - Testes de Integração', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await disconnectDB();
  });

  describe('AVAIL-01: Health check deve estar sempre disponível', () => {
    test('Health check deve retornar status OK', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('OK'); // API retorna 'OK' em maiúsculo
      expect(response.body).toHaveProperty('timestamp');
    });

    test('Health check deve incluir informações do sistema', async () => {
      const response = await request(app).get('/api/health');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('api');
      expect(response.body).toHaveProperty('endpoints');
      expect(typeof response.body.endpoints).toBe('object');
    });
  });

  describe('AVAIL-02: Sistema deve lidar com requisições malformadas', () => {
    test('Deve retornar erro 400 para JSON inválido', async () => {
      const response = await request(app)
        .post('/api/users/auth/login')
        .set('Content-Type', 'application/json')
        .send('invalid json{');

      expect(response.status).toBe(400);
    });

    test('Deve retornar erro 404 para rotas inexistentes', async () => {
      const response = await request(app).get('/api/route-that-does-not-exist');

      expect(response.status).toBe(404);
    });
  });

  describe('AVAIL-03: Sistema deve validar dados de entrada', () => {
    test('Deve rejeitar login com dados incompletos', async () => {
      const response = await request(app)
        .post('/api/users/auth/login')
        .send({ emailOrUsername: 'test' });
      // Sem senha

      expect(response.status).toBe(400);
    });

    test('Deve rejeitar login com email inválido', async () => {
      const response = await request(app)
        .post('/api/users/auth/login')
        .send({ 
          emailOrUsername: 'invalid-email',
          password: 'TestPassword123!'
        });

      expect(response.status).toBe(401);
    });
  });

  describe('AVAIL-04: Sistema deve manter estado consistente', () => {
    test('Múltiplas requisições não devem corromper dados', async () => {
      // Criar usuário de teste
      const testUser = await User.create({
        username: 'availtest',
        email: 'availtest@test.com',
        name: 'Availability Test',
        passwordHash: 'TestPassword123!',
        role: 'guest'
      });

      // Fazer múltiplas requisições de login
      const loginPromises = Array(5).fill(null).map(() =>
        request(app)
          .post('/api/users/auth/login')
          .send({ 
            emailOrUsername: 'availtest', 
            password: 'TestPassword123!' 
          })
      );

      const responses = await Promise.all(loginPromises);

      // Todas devem ter sucesso
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.data).toHaveProperty('accessToken');
      });

      // Verificar que usuário ainda existe e está íntegro
      const user = await User.findById(testUser._id);
      expect(user).toBeDefined();
      expect(user.username).toBe('availtest');

      // Limpar
      await User.deleteOne({ username: 'availtest' });
    });
  });

  describe('AVAIL-05: Sistema deve retornar mensagens de erro apropriadas', () => {
    test('Erro 401 deve incluir mensagem clara', async () => {
      const response = await request(app)
        .get('/api/projects')
        // Sem token de autenticação

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('message');
      expect(response.body.message).toContain('requerido');
    });

    test('Erro 404 deve incluir informação útil', async () => {
      // Criar usuário e token para acessar rota protegida
      const testUser = await User.create({
        username: 'avail404test',
        email: 'avail404test@test.com',
        name: 'Availability 404 Test',
        passwordHash: 'TestPassword123!',
        role: 'guest'
      });

      const loginResponse = await request(app)
        .post('/api/users/auth/login')
        .send({ 
          emailOrUsername: 'avail404test', 
          password: 'TestPassword123!' 
        });

      const token = loginResponse.body.data.accessToken;

      // Usar um ObjectId válido mas inexistente
      const fakeId = '507f1f77bcf86cd799439011';
      const response = await request(app)
        .get(`/api/projects/${fakeId}`)
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('message');

      // Limpar
      await User.deleteOne({ username: 'avail404test' });
    });
  });
});


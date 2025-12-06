const request = require('supertest');
const app = require('../../src/app');
const connectDB = require('../../src/Infrastructure/database');
const { disconnectDB } = require('../../src/Infrastructure/database');
const { User, Portfolio, Project } = require('../../src/Models');
const { redisService } = require('../../src/Middleware/tracking');

jest.setTimeout(60000);

describe('Performance e Carga - Testes de Integração', () => {
  let authToken;
  let testUser;
  let testPortfolio;
  let projectIds = [];

  beforeAll(async () => {
    await connectDB();

    // Criar usuário de teste
    testUser = await User.create({
      username: 'perftest',
      email: 'perftest@test.com',
      name: 'Performance Test User',
      passwordHash: 'TestPassword123!',
      role: 'project_manager'
    });

    const loginResponse = await request(app)
      .post('/api/users/auth/login')
      .send({ emailOrUsername: 'perftest', password: 'TestPassword123!' });
    authToken = loginResponse.body.data.accessToken;

    // Criar portfólio
    testPortfolio = await Portfolio.create({
      name: 'Performance Test Portfolio',
      description: 'Portfólio para testes de performance',
      ownerId: testUser._id
    });
  });

  afterAll(async () => {
    await Project.deleteMany({ _id: { $in: projectIds } });
    await Portfolio.deleteMany({ _id: testPortfolio._id });
    await User.deleteOne({ username: 'perftest' });

    if (redisService && redisService.redis) {
      await redisService.redis.quit();
    }
    await disconnectDB();
  });

  describe('PERF-01: Health check deve responder rapidamente', () => {
    test('Health check deve responder em menos de 100ms', async () => {
      const startTime = Date.now();
      const response = await request(app).get('/api/health');
      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(response.status).toBe(200);
      expect(responseTime).toBeLessThan(100);
    });
  });

  describe('PERF-02: Múltiplas requisições simultâneas', () => {
    test('Deve lidar com 10 requisições simultâneas ao health check', async () => {
      const requests = Array(10).fill(null).map(() =>
        request(app).get('/api/health')
      );

      const startTime = Date.now();
      const responses = await Promise.all(requests);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Todas devem ter sucesso
      responses.forEach(response => {
        expect(response.status).toBe(200);
      });

      // Deve completar em tempo razoável (< 1s)
      expect(totalTime).toBeLessThan(1000);
    });
  });

  describe('PERF-03: Criação de múltiplos projetos', () => {
    test('Deve criar 20 projetos em tempo aceitável', async () => {
      const startTime = Date.now();
      const createPromises = [];

      for (let i = 0; i < 20; i++) {
        createPromises.push(
          request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
              name: `Performance Test Project Number ${i}`,
              portfolioId: testPortfolio._id.toString(),
              managerId: testUser._id.toString(), // Passar como string
              status: 'Execução',
              tapData: {
                objective: `Teste de performance ${i}`,
                kpis: [],
                risks: [],
                budget: 1000,
                progress: 0
              },
              accessControl: {
                team: [],
                isPublic: true
              }
            })
        );
      }

      const responses = await Promise.all(createPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Verificar que todos foram criados
      const successCount = responses.filter(r => r.status === 201).length;
      
      // Debug: log dos erros se houver
      if (successCount < 20) {
        const errors = responses.filter(r => r.status !== 201);
        if (errors.length > 0) {
          console.log('Erros na criação:', errors[0].status, errors[0].body?.message || errors[0].body);
        }
      }
      
      expect(successCount).toBe(20);

      // Coletar IDs para limpeza
      responses.forEach(response => {
        if (response.status === 201 && response.body.data?._id) {
          projectIds.push(response.body.data._id);
        }
      });

      // Deve completar em menos de 5 segundos
      expect(totalTime).toBeLessThan(5000);
    });
  });

  describe('PERF-04: Consulta de lista de projetos', () => {
    test('Deve listar projetos em tempo aceitável', async () => {
      const startTime = Date.now();
      const response = await request(app)
        .get('/api/projects')
        .set('Authorization', `Bearer ${authToken}`);
      const endTime = Date.now();
      const responseTime = endTime - startTime;

      expect(response.status).toBe(200);
      // Deve responder em menos de 500ms
      expect(responseTime).toBeLessThan(500);
    });
  });

  describe('PERF-05: Autenticação sob carga', () => {
    test('Deve processar múltiplos logins simultâneos', async () => {
      const loginPromises = Array(5).fill(null).map(() =>
        request(app)
          .post('/api/users/auth/login')
          .send({ 
            emailOrUsername: 'perftest', 
            password: 'TestPassword123!' 
          })
      );

      const startTime = Date.now();
      const responses = await Promise.all(loginPromises);
      const endTime = Date.now();
      const totalTime = endTime - startTime;

      // Todas devem ter sucesso
      responses.forEach(response => {
        expect(response.status).toBe(200);
        expect(response.body.data).toHaveProperty('accessToken');
      });

      // Deve completar em menos de 2 segundos
      expect(totalTime).toBeLessThan(2000);
    });
  });
});


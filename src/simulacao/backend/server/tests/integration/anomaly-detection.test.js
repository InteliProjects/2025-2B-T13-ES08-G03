const request = require('supertest');
const app = require('../../src/app');
const connectDB = require('../../src/Infrastructure/database');
const { disconnectDB } = require('../../src/Infrastructure/database');
const { User, Portfolio, Project } = require('../../src/Models');
const { redisService } = require('../../src/Middleware/tracking');

jest.setTimeout(60000);

describe('Detecção de Anomalias - Testes de Integração', () => {
  let authToken;
  let userId;
  let testPortfolio;
  let projectIds = [];
  let consoleLogSpy;
  let consoleWarnSpy;

  beforeAll(async () => {
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    try {
      await connectDB();
    } catch (error) {
      console.error('❌ Failed to connect to MongoDB. Make sure MongoDB is running.');
      console.error('   Start MongoDB with: docker compose up -d backend-mongodb');
      throw error;
    }

    await User.deleteOne({ username: 'testuser' });
    const testUser = await User.create({
      username: 'testuser',
      email: 'testuser@test.com',
      name: 'Test User',
      passwordHash: 'testpassword',
      role: 'project_manager'
    });
    userId = testUser._id.toString();

    await Portfolio.deleteMany({ name: /Security Test Portfolio/i });
    await Project.deleteMany({ name: /Security Test Project/i });

    testPortfolio = await Portfolio.create({
      name: 'Security Test Portfolio',
      description: 'Portfólio temporário para testes de detecção de anomalias',
      ownerId: testUser._id
    });

    const projectsToCreate = Array.from({ length: 7 }).map((_, index) => ({
      name: `Security Test Project ${index + 1}`,
      portfolioId: testPortfolio._id,
      managerId: testUser._id,
      status: 'Execução',
      tapData: {
        objective: 'Validar mecanismo de detecção de anomalias',
        kpis: [],
        risks: [],
        budget: 10000,
        progress: 50
      },
      accessControl: {
        team: [testUser._id],
        isPublic: true
      }
    }));

    const createdProjects = await Project.insertMany(projectsToCreate);
    projectIds = createdProjects.map(project => project._id.toString());

    const loginResponse = await request(app)
      .post('/api/users/auth/login')
      .send({ emailOrUsername: 'testuser', password: 'testpassword' });

    if (loginResponse.status !== 200) {
      throw new Error(`Falha no login: ${loginResponse.status} - ${JSON.stringify(loginResponse.body)}`);
    }

    authToken = loginResponse.body.data.accessToken;
    userId = loginResponse.body.data.user.id;

    await redisService.redis.del(`user:${userId}:projects:hour`);
    await redisService.redis.del(`user:${userId}:blocked`);
  });

  afterAll(async () => {
    try {
      if (userId && redisService && redisService.redis) {
        await redisService.redis.del(`user:${userId}:projects:hour`);
        await redisService.redis.del(`user:${userId}:blocked`);
      }
    } catch (error) {
      console.warn('Error cleaning Redis keys:', error.message);
    }

    try {
      if (redisService && redisService.redis && redisService.redis.status !== 'end') {
        await redisService.redis.quit();
      }
    } catch (error) {
      console.warn('Error closing Redis:', error.message);
    }

    try {
      if (projectIds.length) {
        await Project.deleteMany({ _id: { $in: projectIds } });
      }
      if (testPortfolio) {
        await Portfolio.findByIdAndDelete(testPortfolio._id);
      }
      await User.deleteOne({ username: 'testuser' });
    } catch (error) {
      console.warn('Error cleaning up test data:', error.message);
    }

    if (consoleLogSpy) consoleLogSpy.mockRestore();
    if (consoleWarnSpy) consoleWarnSpy.mockRestore();

    try {
      await disconnectDB();
    } catch (error) {
      console.warn('Error disconnecting DB:', error.message);
    }
  });

  test('TRACK-01: Deve permitir acesso normal a 5 projetos distintos em 1 hora', async () => {
    for (let i = 0; i < 5; i++) {
      const response = await request(app)
        .get(`/api/projects/${projectIds[i]}`)
        .set('Authorization', `Bearer ${authToken}`);
      expect(response.status).toBe(200);
      // Pequeno delay para garantir que o Redis gravou
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    // Aguardar um pouco mais para garantir que todas as gravações assíncronas foram concluídas
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const projectCount = await redisService.redis.scard(`user:${userId}:projects:hour`);
    expect(projectCount).toBe(5);
  });

  test('TRACK-02: Deve bloquear o usuário ao acessar o 6º projeto distinto em 1 hora', async () => {
    const response = await request(app)
      .get(`/api/projects/${projectIds[5]}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);

    await new Promise(resolve => setTimeout(resolve, 200));

    const isBlocked = await redisService.isUserBlocked(userId);
    expect(isBlocked).toBe(true);
  });

  test('TRACK-03: Deve negar o acesso enquanto o usuário estiver bloqueado', async () => {
    const response = await request(app)
      .get(`/api/projects/${projectIds[6]}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(429);
    expect(response.body.error).toBe('TEMPORARILY_BLOCKED');
  });

  test('TRACK-05: Deve permitir acessos repetidos ao mesmo projeto sem contar para o limite', async () => {
    await redisService.redis.del(`user:${userId}:projects:hour`);
    await redisService.redis.del(`user:${userId}:blocked`);

    for (let i = 0; i < 10; i++) {
      const response = await request(app)
        .get(`/api/projects/${projectIds[0]}`)
        .set('Authorization', `Bearer ${authToken}`);
      expect(response.status).toBe(200);
    }

    const projectCount = await redisService.redis.scard(`user:${userId}:projects:hour`);
    expect(projectCount).toBe(1);

    const isBlocked = await redisService.isUserBlocked(userId);
    expect(isBlocked).toBe(false);
  });
});

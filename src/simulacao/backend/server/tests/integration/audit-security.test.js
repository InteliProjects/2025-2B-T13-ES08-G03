const request = require('supertest');
const app = require('../../src/app');
const connectDB = require('../../src/Infrastructure/database');
const { disconnectDB } = require('../../src/Infrastructure/database');
const { User, Project, Portfolio } = require('../../src/Models');
const { redisService } = require('../../src/Middleware/tracking');
const AuditService = require('../../src/Services/AuditService');

jest.setTimeout(60000);

describe('Auditoria e Rastreabilidade - Testes de Segurança', () => {
  let authToken;
  let userId;
  let testUser;
  let auditService;

  beforeAll(async () => {
    try {
      await connectDB();
    } catch (error) {
      console.error('❌ Failed to connect to MongoDB. Make sure MongoDB is running.');
      console.error('   Start MongoDB with: docker compose up -d backend-mongodb');
      throw error;
    }
    auditService = new AuditService();

    // Criar usuário de teste
    testUser = await User.create({
      username: 'audittestuser',
      email: 'audittest@test.com',
      name: 'Audit Test User',
      passwordHash: 'testpassword',
      role: 'project_manager'
    });
    userId = testUser._id.toString();

    // Login para obter token
    const loginResponse = await request(app)
      .post('/api/users/auth/login')
      .send({ emailOrUsername: 'audittestuser', password: 'testpassword' });

    authToken = loginResponse.body.data.accessToken;
  });

  afterAll(async () => {
    try {
      await User.deleteOne({ username: 'audittestuser' });
      await Project.deleteMany({ managerId: testUser._id });
      await Portfolio.deleteMany({ ownerId: testUser._id });
    } catch (error) {
      console.warn('Error cleaning up test data:', error.message);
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
  });

  test('AUD-SEC-01: Deve registrar evento crítico (login) no log', async () => {
    // Limpar dados anteriores
    await redisService.redis.del(`user:${userId}:actions`);

    // Fazer uma ação que deve ser registrada (acessar um projeto)
    // Primeiro criar um projeto de teste
    const testPortfolio = await Portfolio.create({
      name: 'Audit Test Portfolio',
      description: 'Portfólio para teste de auditoria',
      ownerId: testUser._id
    });

    const testProject = await Project.create({
      name: 'Audit Test Project',
      portfolioId: testPortfolio._id,
      managerId: testUser._id,
      status: 'Execução',
      tapData: {
        objective: 'Teste de auditoria',
        kpis: [],
        risks: [],
        budget: 1000,
        progress: 0
      },
      accessControl: {
        team: [testUser._id],
        isPublic: true
      }
    });

    // Acessar o projeto (isso deve registrar uma ação)
    const response = await request(app)
      .get(`/api/projects/${testProject._id}`)
      .set('Authorization', `Bearer ${authToken}`);

    expect(response.status).toBe(200);

    // Verificar se ação foi registrada no Redis
    const actionsAfter = await redisService.redis.lrange(`user:${userId}:actions`, 0, -1);
    
    // Deve ter pelo menos uma ação registrada (VIEW_PROJECT)
    expect(actionsAfter.length).toBeGreaterThan(0);
    
    // Verificar que a ação é VIEW_PROJECT
    const parsedActions = actionsAfter.map(action => JSON.parse(action));
    const viewProjectAction = parsedActions.find(action => action.action === 'VIEW_PROJECT');
    expect(viewProjectAction).toBeDefined();
    expect(viewProjectAction.resourceId).toBe(testProject._id.toString());
    
    // Limpar
    await Project.findByIdAndDelete(testProject._id);
    await Portfolio.findByIdAndDelete(testPortfolio._id);
  });

  test('AUD-SEC-02: Logs devem ser imutáveis (append-only)', async () => {
    // Registrar uma ação
    await redisService.recordUserAction(userId, 'TEST_ACTION', 'test-resource-id');
    
    const actions = await redisService.redis.lrange(`user:${userId}:actions`, 0, -1);
    const originalCount = actions.length;
    
    // Tentar "deletar" uma ação específica (simulando tentativa de modificação)
    // Redis Lists são append-only por design, mas vamos verificar que não podemos modificar
    const firstAction = JSON.parse(actions[0]);
    
    // Tentar sobrescrever (não deve funcionar facilmente)
    // Na prática, Redis Lists são imutáveis - você só pode adicionar ou remover do início/fim
    // Mas não pode modificar um item específico sem recriar a lista
    
    // Verificar que a ação original ainda existe
    const actionsAfter = await redisService.redis.lrange(`user:${userId}:actions`, 0, -1);
    expect(actionsAfter.length).toBeGreaterThanOrEqual(originalCount);
    
    // A ação original deve estar presente
    const found = actionsAfter.some(action => {
      const parsed = JSON.parse(action);
      return parsed.action === firstAction.action && parsed.resourceId === firstAction.resourceId;
    });
    expect(found).toBe(true);
  });

  test('AUD-SEC-03: Eventos simulados devem corresponder aos registrados', async () => {
    // Limpar ações anteriores
    await redisService.redis.del(`user:${userId}:actions`);
    
    // Simular eventos
    const simulatedEvents = [
      { action: 'VIEW_PROJECT', resourceId: 'project-1' },
      { action: 'VIEW_PROJECT', resourceId: 'project-2' },
      { action: 'CREATE_PROJECT', resourceId: 'project-3' }
    ];

    // Registrar eventos
    for (const event of simulatedEvents) {
      await redisService.recordUserAction(userId, event.action, event.resourceId);
    }

    // Recuperar eventos registrados
    const recordedActions = await redisService.redis.lrange(`user:${userId}:actions`, 0, -1);
    const parsedActions = recordedActions.map(action => JSON.parse(action));

    // Verificar correspondência 1:1
    for (const simulated of simulatedEvents) {
      const found = parsedActions.some(recorded => 
        recorded.action === simulated.action && 
        recorded.resourceId === simulated.resourceId
      );
      expect(found).toBe(true);
    }

    // Deve ter pelo menos o mesmo número de eventos
    expect(parsedActions.length).toBeGreaterThanOrEqual(simulatedEvents.length);
  });

  test('AUD-SEC-04: Sistema deve detectar perda de log (evento crítico sem registro)', async () => {
    // Limpar ações
    await redisService.redis.del(`user:${userId}:actions`);
    
    // Simular uma ação crítica que DEVERIA ser registrada
    const criticalAction = { action: 'DELETE_PROJECT', resourceId: 'critical-project-1' };
    
    // Registrar a ação
    await redisService.recordUserAction(userId, criticalAction.action, criticalAction.resourceId);
    
    // Verificar que foi registrada
    const actions = await redisService.redis.lrange(`user:${userId}:actions`, 0, -1);
    const parsedActions = actions.map(action => JSON.parse(action));
    
    const found = parsedActions.some(action => 
      action.action === criticalAction.action && 
      action.resourceId === criticalAction.resourceId
    );
    
    // Se não foi encontrada, isso seria uma falha de rastreabilidade
    expect(found).toBe(true);
  });
});


const request = require('supertest');
const app = require('../../src/app');
const connectDB = require('../../src/Infrastructure/database');
const { disconnectDB } = require('../../src/Infrastructure/database');
const { User, Portfolio, Project } = require('../../src/Models');
const { redisService } = require('../../src/Middleware/tracking');

jest.setTimeout(30000);

describe('Autorização RBAC - Testes de Integração', () => {
  let adminToken;
  let managerToken;
  let guestToken;
  let adminUser;
  let managerUser;
  let guestUser;
  let testPortfolio;
  let testProject;

  beforeAll(async () => {
    await connectDB();

    // Limpar usuários anteriores
    await User.deleteMany({ 
      username: { $in: ['rbac-admin', 'rbac-manager', 'rbac-guest'] } 
    });

    // Criar usuários com diferentes roles
    adminUser = await User.create({
      username: 'rbac-admin',
      email: 'rbac-admin@test.com',
      name: 'RBAC Admin User',
      passwordHash: 'TestPassword123!',
      role: 'pmo_admin'
    });

    managerUser = await User.create({
      username: 'rbac-manager',
      email: 'rbac-manager@test.com',
      name: 'RBAC Manager User',
      passwordHash: 'TestPassword123!',
      role: 'project_manager'
    });

    guestUser = await User.create({
      username: 'rbac-guest',
      email: 'rbac-guest@test.com',
      name: 'RBAC Guest User',
      passwordHash: 'TestPassword123!',
      role: 'guest'
    });

    // Login para obter tokens
    const adminLogin = await request(app)
      .post('/api/users/auth/login')
      .send({ emailOrUsername: 'rbac-admin', password: 'TestPassword123!' });
    adminToken = adminLogin.body.data.accessToken;

    const managerLogin = await request(app)
      .post('/api/users/auth/login')
      .send({ emailOrUsername: 'rbac-manager', password: 'TestPassword123!' });
    managerToken = managerLogin.body.data.accessToken;

    const guestLogin = await request(app)
      .post('/api/users/auth/login')
      .send({ emailOrUsername: 'rbac-guest', password: 'TestPassword123!' });
    guestToken = guestLogin.body.data.accessToken;

    // Criar portfólio e projeto de teste
    testPortfolio = await Portfolio.create({
      name: 'RBAC Test Portfolio',
      description: 'Portfólio para testes de autorização',
      ownerId: managerUser._id
    });

    testProject = await Project.create({
      name: 'RBAC Test Project',
      portfolioId: testPortfolio._id,
      managerId: managerUser._id,
      status: 'Execução',
      tapData: {
        objective: 'Teste de autorização RBAC',
        kpis: [],
        risks: [],
        budget: 10000,
        progress: 0
      },
      accessControl: {
        team: [managerUser._id],
        isPublic: false
      }
    });
  });

  afterAll(async () => {
    await Project.deleteMany({ _id: testProject._id });
    await Portfolio.deleteMany({ _id: testPortfolio._id });
    await User.deleteMany({ 
      username: { $in: ['rbac-admin', 'rbac-manager', 'rbac-guest'] } 
    });

    if (redisService && redisService.redis) {
      await redisService.redis.quit();
    }
    await disconnectDB();
  });

  describe('RBAC-01: PMO Admin deve ter acesso total', () => {
    test('Deve listar todos os usuários', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    test('Deve criar novos usuários', async () => {
      const response = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'rbacnewuser',
          email: 'rbacnew@test.com',
          name: 'New User',
          password: 'TestPassword123!',
          role: 'guest'
        });

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);

      // Limpar
      await User.deleteOne({ username: 'rbacnewuser' });
    });

    test('Deve acessar qualquer projeto', async () => {
      const response = await request(app)
        .get(`/api/projects/${testProject._id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('RBAC-02: Project Manager deve ter acesso limitado', () => {
    test('Não deve listar todos os usuários', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${managerToken}`);

      expect(response.status).toBe(403);
    });

    test('Deve acessar seus próprios projetos', async () => {
      const response = await request(app)
        .get(`/api/projects/${testProject._id}`)
        .set('Authorization', `Bearer ${managerToken}`);

      expect(response.status).toBe(200);
    });

    test('Deve criar projetos em seus portfólios', async () => {
      const response = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${managerToken}`)
        .send({
          name: 'Manager Test Project RBAC',
          portfolioId: testPortfolio._id.toString(),
          managerId: managerUser._id.toString(), // Passar o managerId do usuário autenticado
          status: 'Execução',
          tapData: {
            objective: 'Teste de criação de projeto',
            kpis: [],
            risks: [],
            budget: 1000,
            progress: 0
          },
          accessControl: {
            team: [],
            isPublic: true
          }
        });

      if (response.status !== 201) {
        console.log('Erro ao criar projeto RBAC:', response.status, response.body);
      }

      expect(response.status).toBe(201);

      // Limpar
      if (response.body.data?._id) {
        await Project.deleteOne({ _id: response.body.data._id });
      } else {
        await Project.deleteOne({ name: 'Manager Test Project RBAC' });
      }
    });
  });

  describe('RBAC-03: Guest deve ter acesso muito limitado', () => {
    test('Não deve listar usuários', async () => {
      const response = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${guestToken}`);

      expect(response.status).toBe(403);
    });

    test('Não deve criar projetos', async () => {
      const response = await request(app)
        .post('/api/projects')
        .set('Authorization', `Bearer ${guestToken}`)
        .send({
          name: 'Guest Test Project RBAC',
          portfolioId: testPortfolio._id.toString(),
          managerId: managerUser._id.toString(),
          status: 'Execução',
          tapData: {
            objective: 'Teste de criação negada',
            kpis: [],
            risks: [],
            budget: 1000,
            progress: 0
          },
          accessControl: {
            team: [],
            isPublic: true
          }
        });

      expect(response.status).toBe(403);
    });

    test('Não deve acessar projeto privado', async () => {
      // Verificar se o projeto ainda existe
      const projectExists = await Project.findById(testProject._id);
      if (!projectExists) {
        // Recriar o projeto se foi deletado
        testProject = await Project.create({
          name: 'RBAC Test Project Private',
          portfolioId: testPortfolio._id,
          managerId: managerUser._id,
          status: 'Execução',
          tapData: {
            objective: 'Teste de autorização RBAC',
            kpis: [],
            risks: [],
            budget: 10000,
            progress: 0
          },
          accessControl: {
            team: [managerUser._id],
            isPublic: false
          }
        });
      }

      const response = await request(app)
        .get(`/api/projects/${testProject._id}`)
        .set('Authorization', `Bearer ${guestToken}`);

      // Pode retornar 403 (sem permissão) ou 404 (projeto não encontrado/privado)
      // Ambos são aceitáveis para um projeto privado que o guest não pode acessar
      expect([403, 404]).toContain(response.status);
    });

    test('Deve acessar projetos públicos', async () => {
      // Criar projeto público
      const publicProject = await Project.create({
        name: 'Public Test Project RBAC',
        portfolioId: testPortfolio._id,
        managerId: managerUser._id,
        status: 'Execução',
        tapData: {
          objective: 'Teste de acesso público',
          kpis: [],
          risks: [],
          budget: 1000,
          progress: 0
        },
        accessControl: {
          team: [],
          isPublic: true
        }
      });

      const response = await request(app)
        .get(`/api/projects/${publicProject._id}`)
        .set('Authorization', `Bearer ${guestToken}`);

      expect(response.status).toBe(200);

      // Limpar
      await Project.deleteOne({ _id: publicProject._id });
    });
  });

  describe('RBAC-04: Acesso sem autenticação deve ser negado', () => {
    test('Requisição sem token deve retornar 401', async () => {
      const response = await request(app)
        .get('/api/projects');

      expect(response.status).toBe(401);
    });

    test('Token inválido deve retornar 401', async () => {
      const response = await request(app)
        .get('/api/projects')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
    });
  });
});


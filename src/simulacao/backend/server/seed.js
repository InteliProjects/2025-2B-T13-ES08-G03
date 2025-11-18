#!/usr/bin/env node
/**
 * Script de Seed para Popular o Banco de Dados
 * PMO Estação da Luz - Sistema de Tracking
 */

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

// Importar Models
const { User, Portfolio, Project } = require('./src/Models');

// Configuração do MongoDB
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://admin:password@backend-mongodb:27017/pmo_estacao_luz?authSource=admin';

async function seedDatabase() {
  try {
    console.log('🌱 Iniciando verificação do banco de dados...');
    
    // Conectar ao MongoDB
    await mongoose.connect(MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('✅ Conectado ao MongoDB');

    // Verificar se já há dados
    const userCount = await User.countDocuments({});
    if (userCount > 0) {
      console.log(`📦 Banco já inicializado com ${userCount} usuários. Pulando seeding...`);
      await mongoose.connection.close();
      return;
    }

    console.log('🧹 Banco vazio, executando seeding inicial...');

    // 1. Criar Usuário PMO Admin
    console.log('👤 Criando usuário PMO Admin...');
    // O modelo User fará o hash automaticamente no middleware pre('save')
    
    const adminUser = new User({
      username: 'admin',
      email: 'admin@pmo.com',
      name: 'Administrador PMO',
      passwordHash: 'Admin123!', // Será hasheado pelo middleware
      role: 'pmo_admin'
    });
    
    await adminUser.save();
    console.log(`✅ Usuário criado: ${adminUser.username} (${adminUser._id})`);

    // 2. Criar 3 Portfólios
    console.log('📁 Criando portfólios...');
    
    const portfolios = [
      {
        name: 'Portfolio Estratégico 2025',
        description: 'Portfolio principal com projetos estratégicos para 2025 incluindo transformação digital e modernização de processos',
        ownerId: adminUser._id
      },
      {
        name: 'Portfolio de Inovação',
        description: 'Portfolio focado em projetos de inovação tecnológica, pesquisa e desenvolvimento de novas soluções',
        ownerId: adminUser._id
      },
      {
        name: 'Portfolio Operacional',
        description: 'Portfolio com projetos de melhoria operacional, otimização de processos e redução de custos',
        ownerId: adminUser._id
      }
    ];

    const createdPortfolios = [];
    for (const portfolioData of portfolios) {
      const portfolio = new Portfolio(portfolioData);
      await portfolio.save();
      createdPortfolios.push(portfolio);
      console.log(`✅ Portfolio criado: ${portfolio.name} (${portfolio._id})`);
    }

    // 3. Criar 10 Projetos no primeiro portfólio
    console.log('🚀 Criando 10 projetos...');
    
    const strategicPortfolio = createdPortfolios[0];
    
    const projects = [
      {
        name: 'Sistema de Gestão PMO',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Execução',
        tapData: {
          objective: 'Desenvolver sistema completo de gestão de portfólios e projetos',
          kpis: [
            { name: 'Funcionalidades Implementadas', target: '100%', current: '75%', unit: '%' },
            { name: 'Usuários Ativos', target: '50', current: '25', unit: 'usuários' }
          ],
          risks: [
            { description: 'Atraso na integração com sistemas legados', level: 'Médio', mitigation: 'Planejamento de testes antecipado' }
          ],
          progress: 75,
          notes: 'Frontend (Next.js) + Backend (Express/Node) + MongoDB + Redis para tracking',
          budget: 150000,
          startDate: new Date('2025-01-15'),
          endDate: new Date('2025-06-30')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: false
        }
      },
      {
        name: 'Portal de Dashboards Executivos',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Planejamento',
        tapData: {
          objective: 'Criar portal com dashboards em tempo real para tomada de decisão',
          kpis: [
            { name: 'Dashboards Configurados', target: '15', current: '3', unit: 'dashboards' }
          ],
          risks: [
            { description: 'Qualidade dos dados fonte', level: 'Alto', mitigation: 'Auditoria prévia dos dados' }
          ],
          progress: 20,
          notes: 'Integração com múltiplas fontes de dados',
          budget: 80000,
          startDate: new Date('2025-03-01'),
          endDate: new Date('2025-08-15')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: true
        }
      },
      {
        name: 'Automação de Processos Financeiros',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Execução',
        tapData: {
          objective: 'Automatizar fluxos de aprovação e controle financeiro',
          kpis: [
            { name: 'Processos Automatizados', target: '10', current: '6', unit: 'processos' },
            { name: 'Redução Tempo Processamento', target: '50%', current: '35%', unit: '%' }
          ],
          risks: [
            { description: 'Resistência à mudança organizacional', level: 'Médio', mitigation: 'Programa de change management' }
          ],
          progress: 60,
          notes: 'RPA + API integrations + workflow engine',
          budget: 120000,
          startDate: new Date('2025-02-01'),
          endDate: new Date('2025-07-30')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: false
        }
      },
      {
        name: 'Migração para Cloud AWS',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Execução',
        tapData: {
          objective: 'Migrar infraestrutura crítica para ambiente cloud',
          kpis: [
            { name: 'Sistemas Migrados', target: '25', current: '12', unit: 'sistemas' },
            { name: 'Redução Custos Infra', target: '30%', current: '15%', unit: '%' }
          ],
          risks: [
            { description: 'Downtime durante migração', level: 'Alto', mitigation: 'Migração em janelas programadas' }
          ],
          progress: 48,
          notes: 'AWS EC2, RDS, S3, CloudFront',
          budget: 200000,
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-09-30')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: true
        }
      },
      {
        name: 'Sistema de BI e Analytics',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Planejamento',
        tapData: {
          objective: 'Implementar solução de business intelligence corporativa',
          kpis: [
            { name: 'Relatórios Automatizados', target: '30', current: '5', unit: 'relatórios' }
          ],
          risks: [
            { description: 'Complexidade de integração de dados', level: 'Alto', mitigation: 'POC com dados limitados' }
          ],
          progress: 15,
          notes: 'Power BI + Data Lake + ETL pipelines',
          budget: 180000,
          startDate: new Date('2025-04-01'),
          endDate: new Date('2025-11-30')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: false
        }
      },
      {
        name: 'Modernização do ERP',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Planejamento',
        tapData: {
          objective: 'Atualizar sistema ERP para versão mais recente',
          kpis: [
            { name: 'Módulos Atualizados', target: '8', current: '0', unit: 'módulos' }
          ],
          risks: [
            { description: 'Perda de customizações', level: 'Crítico', mitigation: 'Mapeamento completo de customizações' }
          ],
          progress: 5,
          notes: 'Análise de impacto em andamento',
          budget: 300000,
          startDate: new Date('2025-05-01'),
          endDate: new Date('2025-12-31')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: false
        }
      },
      {
        name: 'App Mobile Corporativo',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Execução',
        tapData: {
          objective: 'Desenvolver aplicativo mobile para colaboradores',
          kpis: [
            { name: 'Features Implementadas', target: '20', current: '14', unit: 'features' },
            { name: 'Downloads', target: '500', current: '280', unit: 'downloads' }
          ],
          risks: [
            { description: 'Performance em dispositivos antigos', level: 'Baixo', mitigation: 'Testes em múltiplos devices' }
          ],
          progress: 70,
          notes: 'React Native + Firebase + Push notifications',
          budget: 90000,
          startDate: new Date('2025-01-20'),
          endDate: new Date('2025-05-30')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: true
        }
      },
      {
        name: 'Segurança Cibernética',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Execução',
        tapData: {
          objective: 'Implementar framework de segurança corporativa',
          kpis: [
            { name: 'Vulnerabilidades Corrigidas', target: '100%', current: '85%', unit: '%' },
            { name: 'Colaboradores Treinados', target: '200', current: '150', unit: 'pessoas' }
          ],
          risks: [
            { description: 'Novas ameaças emergentes', level: 'Alto', mitigation: 'Monitoramento contínuo' }
          ],
          progress: 85,
          notes: 'SIEM + Zero Trust + Security Training',
          budget: 160000,
          startDate: new Date('2025-01-10'),
          endDate: new Date('2025-08-31')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: false
        }
      },
      {
        name: 'Plataforma de E-learning',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Planejamento',
        tapData: {
          objective: 'Criar plataforma de treinamento online para colaboradores',
          kpis: [
            { name: 'Cursos Disponibilizados', target: '50', current: '8', unit: 'cursos' }
          ],
          risks: [
            { description: 'Baixa adesão dos usuários', level: 'Médio', mitigation: 'Gamificação e incentivos' }
          ],
          progress: 25,
          notes: 'LMS customizado + sistema de certificações',
          budget: 70000,
          startDate: new Date('2025-06-01'),
          endDate: new Date('2025-10-31')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: true
        }
      },
      {
        name: 'Otimização de Data Center',
        portfolioId: strategicPortfolio._id,
        managerId: adminUser._id,
        status: 'Planejamento',
        tapData: {
          objective: 'Modernizar infraestrutura do data center local',
          kpis: [
            { name: 'Eficiência Energética', target: '+25%', current: '+5%', unit: '%' },
            { name: 'Disponibilidade', target: '99.9%', current: '99.5%', unit: '%' }
          ],
          risks: [
            { description: 'Interrupção de serviços críticos', level: 'Crítico', mitigation: 'Redundância e failover' }
          ],
          progress: 10,
          notes: 'Virtualização + cooling + monitoring',
          budget: 250000,
          startDate: new Date('2025-07-01'),
          endDate: new Date('2026-01-31')
        },
        accessControl: {
          team: [{ _id: adminUser._id, username: adminUser.username, name: adminUser.name }],
          isPublic: false
        }
      }
    ];

    for (let i = 0; i < projects.length; i++) {
      const project = new Project(projects[i]);
      await project.save();
      console.log(`✅ Projeto ${i+1}/10 criado: ${project.name} (${project._id})`);
    }

    console.log('\n🎉 SEED CONCLUÍDO COM SUCESSO!');
    console.log('\n📊 RESUMO DOS DADOS CRIADOS:');
    console.log(`👤 Usuários: 1 PMO Admin`);
    console.log(`📁 Portfólios: ${createdPortfolios.length}`);
    console.log(`🚀 Projetos: ${projects.length} (todos no Portfolio Estratégico 2025)`);
    console.log('\n🔑 CREDENCIAIS DE ACESSO:');
    console.log(`Username: admin`);
    console.log(`Password: Admin123!`);
    console.log(`Email: admin@pmo.com`);
    console.log(`Role: pmo_admin`);

  } catch (error) {
    console.error('❌ Erro durante o seed:', error.message);
    console.error(error.stack);
  } finally {
    await mongoose.connection.close();
    console.log('\n✅ Conexão com MongoDB fechada');
    process.exit(0);
  }
}

// Executar seed se chamado diretamente
if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
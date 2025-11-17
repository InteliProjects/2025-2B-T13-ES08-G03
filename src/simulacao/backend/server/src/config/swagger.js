const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

// Swagger definition
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'PMO Estação da Luz - API',
    version: '1.0.0',
    description: 'API RESTful para gestão de portfolios e projetos do PMO Estação da Luz',
    contact: {
      name: 'Equipe Estação da Luz',
      email: 'api@estacaodaluz.com'
    },
    license: {
      name: 'ISC',
    }
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor de Desenvolvimento'
    }
  ],
  components: {
    schemas: {
      User: {
        type: 'object',
        required: ['username', 'email', 'name', 'role'],
        properties: {
          _id: {
            type: 'string',
            description: 'ID único do usuário'
          },
          username: {
            type: 'string',
            description: 'Nome de usuário único'
          },
          email: {
            type: 'string',
            format: 'email',
            description: 'Email único do usuário'
          },
          name: {
            type: 'string',
            description: 'Nome completo do usuário'
          },
          role: {
            type: 'string',
            enum: ['pmo_admin', 'project_manager', 'guest'],
            description: 'Role/papel do usuário no sistema'
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data de criação'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data da última atualização'
          }
        }
      },
      Portfolio: {
        type: 'object',
        required: ['name', 'ownerId'],
        properties: {
          _id: {
            type: 'string',
            description: 'ID único do portfolio'
          },
          name: {
            type: 'string',
            description: 'Nome do portfolio'
          },
          description: {
            type: 'string',
            description: 'Descrição do portfolio'
          },
          ownerId: {
            type: 'string',
            description: 'ID do proprietário (usuário)'
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data de criação'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data da última atualização'
          }
        }
      },
      Project: {
        type: 'object',
        required: ['name', 'portfolioId', 'managerId'],
        properties: {
          _id: {
            type: 'string',
            description: 'ID único do projeto'
          },
          name: {
            type: 'string',
            description: 'Nome do projeto'
          },
          portfolioId: {
            type: 'string',
            description: 'ID do portfolio ao qual pertence'
          },
          managerId: {
            type: 'string',
            description: 'ID do gerente do projeto'
          },
          status: {
            type: 'string',
            enum: ['Planejamento', 'Execução', 'Concluído', 'Cancelado'],
            description: 'Status atual do projeto'
          },
          tapData: {
            type: 'object',
            description: 'Dados TAP flexíveis (Modo Estúdio)'
          },
          accessControl: {
            type: 'object',
            properties: {
              team: {
                type: 'array',
                items: {
                  type: 'string'
                },
                description: 'Array de IDs dos membros da equipe'
              },
              isPublic: {
                type: 'boolean',
                description: 'Se o projeto é público ou privado'
              }
            }
          },
          createdAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data de criação'
          },
          updatedAt: {
            type: 'string',
            format: 'date-time',
            description: 'Data da última atualização'
          }
        }
      },
      Error: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: false
          },
          message: {
            type: 'string',
            description: 'Mensagem de erro'
          },
          errors: {
            type: 'object',
            description: 'Detalhes adicionais do erro'
          },
          timestamp: {
            type: 'string',
            format: 'date-time',
            description: 'Timestamp do erro'
          }
        }
      },
      Success: {
        type: 'object',
        properties: {
          success: {
            type: 'boolean',
            example: true
          },
          message: {
            type: 'string',
            description: 'Mensagem de sucesso'
          },
          data: {
            type: 'object',
            description: 'Dados de resposta'
          },
          timestamp: {
            type: 'string',
            format: 'date-time',
            description: 'Timestamp da resposta'
          }
        }
      }
    },
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Token JWT obtido via /api/users/auth/login'
      }
    }
  },
  security: [
    {
      bearerAuth: []
    }
  ],
  tags: [
    {
      name: 'Authentication',
      description: 'Operações de autenticação e autorização'
    },
    {
      name: 'Users',
      description: 'Gestão de usuários'
    },
    {
      name: 'Portfolios',
      description: 'Gestão de portfolios'
    },
    {
      name: 'Projects',
      description: 'Gestão de projetos'
    }
  ]
};

// Options for the swagger docs
const options = {
  definition: swaggerDefinition,
  // Paths to files containing OpenAPI definitions
  apis: [
    './src/Controllers/*.js',
    './src/Routes/*.js',
    './src/Models/*.js'
  ],
};

// Initialize swagger-jsdoc
const swaggerSpec = swaggerJSDoc(options);

/**
 * Setup Swagger middleware for Express app
 * @param {Object} app - Express application instance
 */
function setupSwagger(app) {
  // Swagger page
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'PMO API - Documentação',
    customfavIcon: '/favicon.ico',
    swaggerOptions: {
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true
    }
  }));

  // Raw swagger spec in JSON
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });

  console.log('📚 Swagger documentation available at: http://localhost:3000/api-docs');
}

module.exports = {
  setupSwagger,
  swaggerSpec
};
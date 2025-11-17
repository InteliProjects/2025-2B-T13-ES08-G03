const mongoose = require('mongoose');
const Joi = require('joi');

// Sub-schemas para estruturas complexas
const kpiSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do KPI é obrigatório'],
    trim: true,
    maxlength: [100, 'Nome do KPI não pode exceder 100 caracteres']
  },
  target: {
    type: String,
    required: [true, 'Meta do KPI é obrigatória'],
    trim: true,
    maxlength: [50, 'Meta não pode exceder 50 caracteres']
  },
  current: {
    type: String,
    trim: true,
    maxlength: [50, 'Valor atual não pode exceder 50 caracteres'],
    default: null
  },
  unit: {
    type: String,
    trim: true,
    maxlength: [20, 'Unidade não pode exceder 20 caracteres'],
    default: null
  }
}, { _id: false });

const riskSchema = new mongoose.Schema({
  description: {
    type: String,
    required: [true, 'Descrição do risco é obrigatória'],
    trim: true,
    maxlength: [500, 'Descrição não pode exceder 500 caracteres']
  },
  level: {
    type: String,
    required: [true, 'Nível do risco é obrigatório'],
    enum: {
      values: ['Baixo', 'Médio', 'Alto', 'Crítico'],
      message: 'Nível deve ser: Baixo, Médio, Alto ou Crítico'
    }
  },
  mitigation: {
    type: String,
    trim: true,
    maxlength: [500, 'Mitigação não pode exceder 500 caracteres'],
    default: null
  },
  probability: {
    type: Number,
    min: [1, 'Probabilidade deve ser entre 1-10'],
    max: [10, 'Probabilidade deve ser entre 1-10'],
    default: null
  },
  impact: {
    type: Number,
    min: [1, 'Impacto deve ser entre 1-10'],
    max: [10, 'Impacto deve ser entre 1-10'],
    default: null
  }
}, { _id: false });

const accessControlSchema = new mongoose.Schema({
  team: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  isPublic: {
    type: Boolean,
    default: false
  }
}, { _id: false });

// Main Project Schema
const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do projeto é obrigatório'],
    trim: true,
    minlength: [5, 'Nome deve ter pelo menos 5 caracteres'],
    maxlength: [200, 'Nome não pode exceder 200 caracteres']
  },
  portfolioId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Portfolio',
    required: [true, 'Portfolio é obrigatório'],
    index: true
  },
  managerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Gerente do projeto é obrigatório'],
    index: true
  },
  status: {
    type: String,
    required: [true, 'Status é obrigatório'],
    enum: {
      values: ['Planejamento', 'Execução', 'Concluído', 'Cancelado'],
      message: 'Status deve ser: Planejamento, Execução, Concluído ou Cancelado'
    },
    default: 'Planejamento',
    index: true
  },
  
  // "Modo Estúdio" - Estrutura flexível para substituir MIRO
  tapData: {
    objective: {
      type: String,
      trim: true,
      maxlength: [1000, 'Objetivo não pode exceder 1000 caracteres'],
      default: null
    },
    kpis: [kpiSchema],
    risks: [riskSchema],
    budget: {
      type: Number,
      min: [0, 'Orçamento deve ser positivo'],
      default: null
    },
    startDate: {
      type: Date,
      default: null
    },
    endDate: {
      type: Date,
      default: null
    },
    progress: {
      type: Number,
      min: [0, 'Progresso deve ser entre 0-100'],
      max: [100, 'Progresso deve ser entre 0-100'],
      default: 0
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [2000, 'Notas não podem exceder 2000 caracteres'],
      default: null
    }
  },
  
  // Controle de acesso granular por projeto
  accessControl: {
    type: accessControlSchema,
    required: true,
    default: () => ({
      team: [],
      isPublic: false
    })
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  deletedAt: {
    type: Date,
    default: null // Soft delete support
  }
}, {
  timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' },
  collection: 'projects'
});

// Índices para performance e segurança
projectSchema.index({ name: 1 });
projectSchema.index({ portfolioId: 1 });
projectSchema.index({ managerId: 1 });
projectSchema.index({ status: 1 });
projectSchema.index({ 'accessControl.team': 1 });
projectSchema.index({ 'accessControl.isPublic': 1 });
projectSchema.index({ deletedAt: 1 });
projectSchema.index({ createdAt: -1 });

// Middleware para atualizar updatedAt
projectSchema.pre(['updateOne', 'findOneAndUpdate'], function() {
  this.set({ updatedAt: new Date() });
});

// Query helper para filtrar deletados (soft delete)
projectSchema.query.notDeleted = function() {
  return this.where({ deletedAt: null });
};

// Query helper para projetos acessíveis por usuário
projectSchema.query.accessibleBy = function(userId) {
  return this.or([
    { 'accessControl.isPublic': true },
    { 'accessControl.team': userId }
  ]);
};

// Virtual para calcular duração do projeto
projectSchema.virtual('duration').get(function() {
  if (this.tapData?.startDate && this.tapData?.endDate) {
    const start = new Date(this.tapData.startDate);
    const end = new Date(this.tapData.endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }
  return null;
});

// Virtual para status de saúde baseado em riscos
projectSchema.virtual('healthStatus').get(function() {
  if (!this.tapData?.risks || this.tapData.risks.length === 0) {
    return 'Saudável';
  }
  
  const criticalRisks = this.tapData.risks.filter(risk => risk.level === 'Crítico');
  const highRisks = this.tapData.risks.filter(risk => risk.level === 'Alto');
  
  if (criticalRisks.length > 0) {
    return 'Crítico';
  }
  if (highRisks.length > 0) {
    return 'Atenção';
  }
  return 'Moderado';
});

// Método para verificar se usuário tem acesso
projectSchema.methods.hasAccess = function(userId) {
  if (this.accessControl.isPublic) {
    return true;
  }
  return this.accessControl.team.includes(userId);
};

// Método para serialização
projectSchema.methods.toSafeObject = function() {
  const projectObject = this.toObject({ virtuals: true });
  delete projectObject.__v;
  return projectObject;
};

// Joi Validation Schemas
const kpiValidation = Joi.object({
  name: Joi.string().max(100).required(),
  target: Joi.string().max(50).required(),
  current: Joi.string().max(50).allow(null),
  unit: Joi.string().max(20).allow(null)
});

const riskValidation = Joi.object({
  description: Joi.string().max(500).required(),
  level: Joi.string().valid('Baixo', 'Médio', 'Alto', 'Crítico').required(),
  mitigation: Joi.string().max(500).allow(null),
  probability: Joi.number().min(1).max(10).allow(null),
  impact: Joi.number().min(1).max(10).allow(null)
});

const createProjectValidation = Joi.object({
  name: Joi.string()
    .min(5)
    .max(200)
    .required()
    .messages({
      'string.min': 'Nome deve ter pelo menos 5 caracteres',
      'string.max': 'Nome não pode exceder 200 caracteres',
      'any.required': 'Nome do projeto é obrigatório'
    }),
  
  portfolioId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      'string.pattern.base': 'Portfolio ID deve ser um ObjectId válido',
      'any.required': 'Portfolio é obrigatório'
    }),
  
  managerId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      'string.pattern.base': 'Manager ID deve ser um ObjectId válido',
      'any.required': 'Gerente do projeto é obrigatório'
    }),
  
  status: Joi.string()
    .valid('Planejamento', 'Execução', 'Concluído', 'Cancelado')
    .default('Planejamento'),
  
  tapData: Joi.object({
    objective: Joi.string().max(1000).allow(null),
    kpis: Joi.array().items(kpiValidation).default([]),
    risks: Joi.array().items(riskValidation).default([]),
    budget: Joi.number().min(0).allow(null),
    startDate: Joi.date().allow(null),
    endDate: Joi.date().allow(null),
    progress: Joi.number().min(0).max(100).default(0),
    notes: Joi.string().max(2000).allow(null)
  }).default({}),
  
  accessControl: Joi.object({
    team: Joi.array().items(
      Joi.string().pattern(/^[0-9a-fA-F]{24}$/)
    ).default([]),
    isPublic: Joi.boolean().default(false)
  }).default({})
});

const updateProjectValidation = Joi.object({
  name: Joi.string().min(5).max(200),
  portfolioId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/),
  managerId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/),
  status: Joi.string().valid('Planejamento', 'Execução', 'Concluído', 'Cancelado'),
  tapData: Joi.object({
    objective: Joi.string().max(1000).allow(null),
    kpis: Joi.array().items(kpiValidation),
    risks: Joi.array().items(riskValidation),
    budget: Joi.number().min(0).allow(null),
    startDate: Joi.date().allow(null),
    endDate: Joi.date().allow(null),
    progress: Joi.number().min(0).max(100),
    notes: Joi.string().max(2000).allow(null)
  }),
  accessControl: Joi.object({
    team: Joi.array().items(
      Joi.string().pattern(/^[0-9a-fA-F]{24}$/)
    ),
    isPublic: Joi.boolean()
  })
});

const Project = mongoose.model('Project', projectSchema);

module.exports = {
  Project,
  createProjectValidation,
  updateProjectValidation
};
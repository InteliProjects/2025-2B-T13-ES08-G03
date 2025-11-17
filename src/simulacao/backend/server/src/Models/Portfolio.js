const mongoose = require('mongoose');
const Joi = require('joi');

// Portfolio Schema for MongoDB
const portfolioSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nome do portfólio é obrigatório'],
    trim: true,
    minlength: [3, 'Nome deve ter pelo menos 3 caracteres'],
    maxlength: [200, 'Nome não pode exceder 200 caracteres']
  },
  description: {
    type: String,
    required: [true, 'Descrição é obrigatória'],
    trim: true,
    minlength: [10, 'Descrição deve ter pelo menos 10 caracteres'],
    maxlength: [1000, 'Descrição não pode exceder 1000 caracteres']
  },
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Owner do portfólio é obrigatório'],
    index: true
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
  collection: 'portfolios'
});

// Índices para performance
portfolioSchema.index({ name: 1 });
portfolioSchema.index({ ownerId: 1 });
portfolioSchema.index({ deletedAt: 1 });
portfolioSchema.index({ createdAt: -1 });

// Middleware para atualizar updatedAt
portfolioSchema.pre(['updateOne', 'findOneAndUpdate'], function() {
  this.set({ updatedAt: new Date() });
});

// Query helper para filtrar deletados (soft delete)
portfolioSchema.query.notDeleted = function() {
  return this.where({ deletedAt: null });
};

// Virtual para contar projetos do portfólio
portfolioSchema.virtual('projectCount', {
  ref: 'Project',
  localField: '_id',
  foreignField: 'portfolioId',
  count: true,
  match: { deletedAt: null }
});

// Método para serialização
portfolioSchema.methods.toSafeObject = function() {
  const portfolioObject = this.toObject({ virtuals: true });
  delete portfolioObject.__v;
  return portfolioObject;
};

// Joi Validation Schema
const createPortfolioValidation = Joi.object({
  name: Joi.string()
    .min(3)
    .max(200)
    .required()
    .messages({
      'string.min': 'Nome deve ter pelo menos 3 caracteres',
      'string.max': 'Nome não pode exceder 200 caracteres',
      'any.required': 'Nome do portfólio é obrigatório'
    }),
  
  description: Joi.string()
    .min(10)
    .max(1000)
    .required()
    .messages({
      'string.min': 'Descrição deve ter pelo menos 10 caracteres',
      'string.max': 'Descrição não pode exceder 1000 caracteres',
      'any.required': 'Descrição é obrigatória'
    }),
  
  ownerId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({
      'string.pattern.base': 'Owner ID deve ser um ObjectId válido',
      'any.required': 'Owner do portfólio é obrigatório'
    })
});

const updatePortfolioValidation = Joi.object({
  name: Joi.string()
    .min(3)
    .max(200)
    .messages({
      'string.min': 'Nome deve ter pelo menos 3 caracteres',
      'string.max': 'Nome não pode exceder 200 caracteres'
    }),
  
  description: Joi.string()
    .min(10)
    .max(1000)
    .messages({
      'string.min': 'Descrição deve ter pelo menos 10 caracteres',
      'string.max': 'Descrição não pode exceder 1000 caracteres'
    }),
  
  ownerId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .messages({
      'string.pattern.base': 'Owner ID deve ser um ObjectId válido'
    })
});

const Portfolio = mongoose.model('Portfolio', portfolioSchema);

module.exports = {
  Portfolio,
  createPortfolioValidation,
  updatePortfolioValidation
};
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Joi = require('joi');

// User Schema for MongoDB
const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username é obrigatório'],
    unique: true,
    trim: true,
    minlength: [3, 'Username deve ter pelo menos 3 caracteres'],
    maxlength: [50, 'Username não pode exceder 50 caracteres']
  },
  email: {
    type: String,
    required: [true, 'Email é obrigatório'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Email deve ter formato válido']
  },
  name: {
    type: String,
    required: [true, 'Nome é obrigatório'],
    trim: true,
    minlength: [2, 'Nome deve ter pelo menos 2 caracteres'],
    maxlength: [100, 'Nome não pode exceder 100 caracteres']
  },
  passwordHash: {
    type: String,
    required: [true, 'Password hash é obrigatório'],
    select: false // Por segurança, não incluir hash em queries normais
  },
  role: {
    type: String,
    required: [true, 'Role é obrigatório'],
    enum: {
      values: ['pmo_admin', 'project_manager', 'guest'],
      message: 'Role deve ser: pmo_admin, project_manager ou guest'
    },
    default: 'guest'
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
  collection: 'users'
});

// Índices para performance
userSchema.index({ username: 1 });
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ deletedAt: 1 });

// Middleware para hash da senha antes de salvar
userSchema.pre('save', async function(next) {
  if (!this.isModified('passwordHash')) {
    return next();
  }
  
  try {
    const saltRounds = 12;
    this.passwordHash = await bcrypt.hash(this.passwordHash, saltRounds);
    next();
  } catch (error) {
    next(error);
  }
});

// Middleware para atualizar updatedAt
userSchema.pre(['updateOne', 'findOneAndUpdate'], function() {
  this.set({ updatedAt: new Date() });
});

// Método para comparar senha
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.passwordHash);
  } catch (error) {
    throw new Error('Erro ao comparar senha');
  }
};

// Método para serialização segura (remove campos sensíveis)
userSchema.methods.toSafeObject = function() {
  const userObject = this.toObject();
  delete userObject.passwordHash;
  delete userObject.__v;
  return userObject;
};

// Query helper para filtrar deletados (soft delete)
userSchema.query.notDeleted = function() {
  return this.where({ deletedAt: null });
};

// Virtual para verificar se user é admin
userSchema.virtual('isAdmin').get(function() {
  return this.role === 'pmo_admin';
});

// Virtual para verificar se user é project manager
userSchema.virtual('isProjectManager').get(function() {
  return this.role === 'project_manager';
});

// Joi Validation Schema
const createUserValidation = Joi.object({
  username: Joi.string()
    .alphanum()
    .min(3)
    .max(50)
    .required()
    .messages({
      'string.alphanum': 'Username deve conter apenas letras e números',
      'string.min': 'Username deve ter pelo menos 3 caracteres',
      'string.max': 'Username não pode exceder 50 caracteres',
      'any.required': 'Username é obrigatório'
    }),
  
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Email deve ter formato válido',
      'any.required': 'Email é obrigatório'
    }),
  
  name: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Nome deve ter pelo menos 2 caracteres',
      'string.max': 'Nome não pode exceder 100 caracteres',
      'any.required': 'Nome é obrigatório'
    }),
  
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .required()
    .messages({
      'string.min': 'Senha deve ter pelo menos 8 caracteres',
      'string.max': 'Senha não pode exceder 128 caracteres',
      'string.pattern.base': 'Senha deve conter pelo menos: 1 minúscula, 1 maiúscula, 1 número e 1 caractere especial',
      'any.required': 'Senha é obrigatória'
    }),
  
  role: Joi.string()
    .valid('pmo_admin', 'project_manager', 'guest')
    .default('guest')
    .messages({
      'any.only': 'Role deve ser: pmo_admin, project_manager ou guest'
    })
});

const updateUserValidation = Joi.object({
  username: Joi.string()
    .alphanum()
    .min(3)
    .max(50)
    .messages({
      'string.alphanum': 'Username deve conter apenas letras e números',
      'string.min': 'Username deve ter pelo menos 3 caracteres',
      'string.max': 'Username não pode exceder 50 caracteres'
    }),
  
  email: Joi.string()
    .email()
    .messages({
      'string.email': 'Email deve ter formato válido'
    }),
  
  name: Joi.string()
    .min(2)
    .max(100)
    .messages({
      'string.min': 'Nome deve ter pelo menos 2 caracteres',
      'string.max': 'Nome não pode exceder 100 caracteres'
    }),
  
  role: Joi.string()
    .valid('pmo_admin', 'project_manager', 'guest')
    .messages({
      'any.only': 'Role deve ser: pmo_admin, project_manager ou guest'
    })
});

const User = mongoose.model('User', userSchema);

module.exports = {
  User,
  createUserValidation,
  updateUserValidation
};
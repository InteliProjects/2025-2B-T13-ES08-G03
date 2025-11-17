const jwt = require('jsonwebtoken');
const { User } = require('../Models');

// JWT Configuration
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

/**
 * Generate JWT tokens (access + refresh)
 * @param {Object} user - User object 
 * @returns {Object} - Access and refresh tokens
 */
function generateTokens(user) {
  const payload = {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, { 
    expiresIn: JWT_EXPIRES_IN,
    issuer: 'pmo-api',
    subject: user._id.toString()
  });

  const refreshToken = jwt.sign(
    { id: user._id, type: 'refresh' }, 
    JWT_SECRET, 
    { 
      expiresIn: JWT_REFRESH_EXPIRES_IN,
      issuer: 'pmo-api'
    }
  );

  return {
    accessToken,
    refreshToken,
    expiresIn: JWT_EXPIRES_IN
  };
}

/**
 * Verify and decode JWT token
 * @param {string} token - JWT token
 * @returns {Object} - Decoded token payload
 */
function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expirado');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Token inválido');
    } else {
      throw new Error('Erro na verificação do token');
    }
  }
}

/**
 * Middleware to authenticate JWT tokens
 * @param {Object} req - Express request
 * @param {Object} res - Express response 
 * @param {Function} next - Next middleware function
 */
async function authenticateToken(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de acesso requerido',
        timestamp: new Date().toISOString()
      });
    }

    const decoded = verifyToken(token);
    
    // Verify user still exists and is active
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user || user.deletedAt) {
      return res.status(401).json({
        success: false,
        message: 'Usuário inválido ou inativo',
        timestamp: new Date().toISOString()
      });
    }

    // Add user info to request
    req.user = {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      name: user.name
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message || 'Falha na autenticação',
      timestamp: new Date().toISOString()
    });
  }
}

/**
 * Middleware to check if user has required role
 * @param {...string} allowedRoles - Roles allowed to access resource
 * @returns {Function} Express middleware function
 */
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Autenticação requerida',
        timestamp: new Date().toISOString()
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Acesso negado. Roles permitidos: ${allowedRoles.join(', ')}`,
        timestamp: new Date().toISOString()
      });
    }

    next();
  };
}

/**
 * Middleware to check if user is PMO Admin
 */
function requirePMOAdmin(req, res, next) {
  return requireRole('pmo_admin')(req, res, next);
}

/**
 * Middleware to check if user is Project Manager or PMO Admin
 */
function requireManagerOrAdmin(req, res, next) {
  return requireRole('project_manager', 'pmo_admin')(req, res, next);
}

/**
 * Optional authentication middleware - sets req.user if token is valid
 */
async function optionalAuth(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ') 
      ? authHeader.slice(7) 
      : null;

    if (token) {
      try {
        const decoded = verifyToken(token);
        const user = await User.findById(decoded.id).select('-passwordHash');
        if (user && !user.deletedAt) {
          req.user = {
            id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            name: user.name
          };
        }
      } catch (error) {
        // Token invalid, but continue without authentication
        req.user = null;
      }
    }

    next();
  } catch (error) {
    next();
  }
}

// Legacy middleware for compatibility
const authMiddleware = authenticateToken;

module.exports = {
  generateTokens,
  verifyToken,
  authenticateToken,
  requireRole,
  requirePMOAdmin,
  requireManagerOrAdmin,
  optionalAuth,
  authMiddleware, // Legacy compatibility
  JWT_SECRET,
  JWT_EXPIRES_IN
};
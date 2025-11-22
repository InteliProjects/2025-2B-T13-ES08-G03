const { RedisService } = require('../Services');

/**
 * Tracking Middleware for User Behavior Monitoring
 * PMO Estação da Luz - Backend Server
 * 
 * Responsible for:
 * - Intercepting user actions and recording them in Redis
 * - Checking if users are blocked due to suspicious behavior
 * - Extracting resource IDs from request parameters
 * - Integrating with RedisService for tracking operations
 */

// Initialize Redis service instance
const redisService = new RedisService();

/**
 * Helper function to record user action
 * @param {string} userId - User ID from req.user
 * @param {string} actionType - Type of action being performed
 * @param {string|null} resourceId - Resource ID if applicable
 * @returns {Promise<boolean>} Success status
 */
async function recordAction(userId, actionType, resourceId = null) {
  try {
    if (!userId || !actionType) {
      console.warn('⚠️ Missing userId or actionType for tracking');
      return false;
    }

    const recorded = await redisService.recordUserAction(userId, actionType, resourceId);
    
    if (recorded) {
      console.log(`📊 Tracked action: ${actionType} by user ${userId}${resourceId ? ` on ${resourceId}` : ''}`);
    } else {
      console.warn(`⚠️ Failed to track action: ${actionType} by user ${userId}`);
    }
    
    return recorded;
  } catch (error) {
    console.error('❌ Error recording user action:', error.message);
    return false;
  }
}

/**
 * Extract resource ID from request parameters based on action type
 * @param {Object} req - Express request object
 * @param {string} actionType - Type of action
 * @returns {string|null} Resource ID
 */
function extractResourceId(req, actionType) {
  try {
    switch (actionType) {
      case 'VIEW_PROJECT':
      case 'UPDATE_PROJECT':
      case 'DELETE_PROJECT':
        return req.params.id || null;
      
      case 'VIEW_PORTFOLIO':
      case 'UPDATE_PORTFOLIO':
      case 'DELETE_PORTFOLIO':
        return req.params.id || null;
      
      case 'LIST_PROJECTS_BY_PORTFOLIO':
        return req.params.portfolioId || null;
      
      case 'LIST_PROJECTS_BY_MANAGER':
        return req.params.managerId || null;
      
      case 'LOGIN':
        return req.user?.id || null;
      
      case 'LIST_PROJECTS':
      case 'LIST_PORTFOLIOS':
      default:
        return null;
    }
  } catch (error) {
    console.error('❌ Error extracting resource ID:', error.message);
    return null;
  }
}

/**
 * Middleware para verificar se usuário está bloqueado
 * Retorna 429 se estiver bloqueado temporariamente
 */
async function checkUserBlocked(req, res, next) {
  try {
    if (!req.user?.id) {
      return next(); // Sem usuário autenticado, continua
    }

    const userId = req.user.id;
    const isBlocked = await redisService.isUserBlocked(userId);
    
    if (isBlocked) {
      console.log(`[SECURITY] Usuário bloqueado tentou acessar: ${req.method} ${req.path}`, {
        userId,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        timestamp: new Date().toISOString()
      });

      // Buscar detalhes do bloqueio
      const blockInfo = await redisService.getBlockInfo(userId);
      
      return res.status(429).json({
        success: false,
        error: 'TEMPORARILY_BLOCKED',
        message: 'Acesso temporariamente bloqueado devido a atividade suspeita',
        blockedUntil: blockInfo?.blockedUntil,
        blockedAt: blockInfo?.blockedAt,
        reason: blockInfo?.reason || 'Suspicious behavior detected',
        retryAfter: blockInfo?.blockedUntil ? Math.max(0, Math.ceil((new Date(blockInfo.blockedUntil) - new Date()) / 1000)) : null,
        timestamp: new Date().toISOString()
      });
    }

    next();
  } catch (error) {
    console.error('[TRACKING] Erro ao verificar bloqueio:', error);
    // Em caso de erro no Redis, permite continuar (fail-safe)
    next();
  }
}

/**
 * Factory function that creates tracking middleware for specific action types
 * @param {string} actionType - Type of action to track
 * @returns {Function} Express middleware function
 */
function trackUserAction(actionType) {
  return async (req, res, next) => {
    try {
      // Skip if no user (should not happen on authenticated routes, except login)
      if (!req.user && actionType !== 'LOGIN') {
        console.warn(`⚠️ trackUserAction(${actionType}) called without authenticated user`);
        return next();
      }

      const userId = req.user?.id;
      const resourceId = extractResourceId(req, actionType);

      // Record the action asynchronously (don't block request)
      recordAction(userId, actionType, resourceId).catch(error => {
        console.error(`❌ Async tracking failed for ${actionType}:`, error.message);
      });

      // For project access actions, check for suspicious behavior after recording
      if (actionType === 'VIEW_PROJECT' && userId) {
        // Check suspicious behavior asynchronously
        setImmediate(async () => {
          try {
            const behavior = await redisService.checkSuspiciousBehavior(userId);
            
            if (behavior.isSuspicious) {
              console.warn(`🚨 SUSPICIOUS BEHAVIOR DETECTED for user ${userId}: ${behavior.projectCount}/${behavior.limit} projects in ${behavior.timeWindow}h`);
              
              // Block the user
              const blockResult = await redisService.blockUser(userId);
              
              if (blockResult.success) {
                console.warn(`🔒 User ${userId} blocked until ${blockResult.blockedUntil}`);
              } else {
                console.error(`❌ Failed to block user ${userId}`);
              }
            }
          } catch (error) {
            console.error(`❌ Error checking suspicious behavior for user ${userId}:`, error.message);
          }
        });
      }

      // Continue with request
      next();
    } catch (error) {
      console.error(`❌ Error in trackUserAction(${actionType}):`, error.message);
      
      // Don't block request on tracking errors
      next();
    }
  };
}

/**
 * Middleware specifically for login tracking
 * Should be used AFTER successful authentication but before response
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Next middleware function
 */
async function trackLogin(req, res, next) {
  try {
    // This middleware should be called after authentication when req.user is available
    if (req.user && req.user.id) {
      // Record login action
      await recordAction(req.user.id, 'LOGIN', req.user.id);
      console.log(`👤 User ${req.user.username} (${req.user.id}) logged in`);
    }
    
    next();
  } catch (error) {
    console.error('❌ Error tracking login:', error.message);
    next();
  }
}

/**
 * Middleware for tracking project dashboard access
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Next middleware function
 */
function trackProjectDashboard(req, res, next) {
  return trackUserAction('VIEW_PROJECT_DASHBOARD')(req, res, next);
}

/**
 * Middleware for tracking portfolio dashboard access
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Next middleware function
 */
function trackPortfolioDashboard(req, res, next) {
  return trackUserAction('VIEW_PORTFOLIO_DASHBOARD')(req, res, next);
}

/**
 * Get user tracking statistics (utility function for debugging)
 * @param {string} userId - User ID
 * @returns {Promise<Object|null>} User tracking stats
 */
async function getUserTrackingStats(userId) {
  try {
    return await redisService.getUserStats(userId);
  } catch (error) {
    console.error('❌ Error getting user tracking stats:', error.message);
    return null;
  }
}

/**
 * Test Redis connection (utility function for health checks)
 * @returns {Promise<boolean>} Connection status
 */
async function testTrackingConnection() {
  try {
    return await redisService.testConnection();
  } catch (error) {
    console.error('❌ Error testing tracking connection:', error.message);
    return false;
  }
}

// Action type constants for consistency
const ACTION_TYPES = {
  // Authentication
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  
  // Project actions
  LIST_PROJECTS: 'LIST_PROJECTS',
  VIEW_PROJECT: 'VIEW_PROJECT',
  CREATE_PROJECT: 'CREATE_PROJECT',
  UPDATE_PROJECT: 'UPDATE_PROJECT',
  DELETE_PROJECT: 'DELETE_PROJECT',
  VIEW_PROJECT_DASHBOARD: 'VIEW_PROJECT_DASHBOARD',
  
  // Portfolio actions
  LIST_PORTFOLIOS: 'LIST_PORTFOLIOS',
  VIEW_PORTFOLIO: 'VIEW_PORTFOLIO',
  CREATE_PORTFOLIO: 'CREATE_PORTFOLIO',
  UPDATE_PORTFOLIO: 'UPDATE_PORTFOLIO',
  DELETE_PORTFOLIO: 'DELETE_PORTFOLIO',
  VIEW_PORTFOLIO_DASHBOARD: 'VIEW_PORTFOLIO_DASHBOARD',
  
  // Cross-reference actions
  LIST_PROJECTS_BY_PORTFOLIO: 'LIST_PROJECTS_BY_PORTFOLIO',
  LIST_PROJECTS_BY_MANAGER: 'LIST_PROJECTS_BY_MANAGER',
  
  // System actions
  USER_BLOCKED: 'USER_BLOCKED',
  USER_UNBLOCKED: 'USER_UNBLOCKED'
};

module.exports = {
  // Core middleware functions
  trackUserAction,
  checkUserBlocked,
  trackLogin,
  trackProjectDashboard,
  trackPortfolioDashboard,
  
  // Utility functions
  recordAction,
  extractResourceId,
  getUserTrackingStats,
  testTrackingConnection,
  
  // Constants
  ACTION_TYPES,
  
  // Redis service reference (for direct access if needed)
  redisService
};
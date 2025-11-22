/**
 * Parquet Utilities for Audit Data Lake
 * PMO Estação da Luz - Backend Server
 * 
 * Responsible for:
 * - Creating optimized Parquet schemas for different data types
 * - Handling data type conversions for Parquet format
 * - Managing compression and partitioning strategies
 * - Following memory bank patterns for audit data structures
 */

const parquet = require('parquet-wasm');

class ParquetUtils {
  constructor() {
    // Schema definitions based on memory bank investigation
    this.SCHEMAS = {
      ACTIONS: this.createActionsSchema(),
      PROJECT_ACCESS: this.createProjectAccessSchema(), 
      TIMELINE: this.createTimelineSchema(),
      BLOCKS: this.createBlockSchema()
    };
    
    // Compression options
    this.COMPRESSION_OPTIONS = {
      SNAPPY: 'SNAPPY',
      GZIP: 'GZIP',
      LZ4: 'LZ4',
      BROTLI: 'BROTLI'
    };
  }

  /**
   * Create schema for user actions data
   * Based on RedisService user actions structure from memory bank
   * @returns {Object} Parquet schema for actions
   */
  createActionsSchema() {
    return {
      // Core action fields (from memory bank investigation)
      action: { type: 'UTF8', optional: false }, // LOGIN, VIEW_PROJECT, etc.
      resourceId: { type: 'UTF8', optional: true }, // Project/Portfolio ID
      userId: { type: 'UTF8', optional: false }, // User who performed action
      
      // Timestamp fields (ISO format from toISOString() pattern found)
      timestamp: { type: 'TIMESTAMP_MILLIS', optional: false }, // Action timestamp
      extractedAt: { type: 'TIMESTAMP_MILLIS', optional: false }, // ETL timestamp
      
      // Metadata fields
      dataType: { type: 'UTF8', optional: false }, // 'user_actions'
      redisKey: { type: 'UTF8', optional: false }, // Source Redis key
      
      // Partitioning fields for efficient queries
      date: { type: 'UTF8', optional: false }, // YYYY-MM-DD format
      hour: { type: 'INT32', optional: false }, // Hour of day (0-23)
      
      // Additional context (optional fields)
      actionCategory: { type: 'UTF8', optional: true }, // PROJECT, PORTFOLIO, USER, AUTH
      sessionContext: { type: 'UTF8', optional: true }, // Additional session info
    };
  }

  /**
   * Create schema for project access data
   * Based on RedisService project tracking from memory bank
   * @returns {Object} Parquet schema for project access
   */
  createProjectAccessSchema() {
    return {
      // User identification
      userId: { type: 'UTF8', optional: false },
      
      // Project access data (from Sets in Redis)
      projectIds: { type: 'UTF8', optional: false }, // JSON array as string
      uniqueProjectCount: { type: 'INT32', optional: false },
      
      // Time window information (from TTL analysis)
      windowType: { type: 'UTF8', optional: false }, // 'hourly_access'
      ttlSeconds: { type: 'INT32', optional: true }, // Remaining TTL
      
      // Timestamps
      extractedAt: { type: 'TIMESTAMP_MILLIS', optional: false },
      windowStart: { type: 'TIMESTAMP_MILLIS', optional: true },
      windowEnd: { type: 'TIMESTAMP_MILLIS', optional: true },
      
      // Metadata
      dataType: { type: 'UTF8', optional: false }, // 'project_access'
      redisKey: { type: 'UTF8', optional: false },
      
      // Partitioning
      date: { type: 'UTF8', optional: false },
      hour: { type: 'INT32', optional: false },
      
      // Suspicious behavior flags (from memory bank limits)
      isSuspicious: { type: 'BOOLEAN', optional: true }, // > 5 projects
      suspiciousThreshold: { type: 'INT32', optional: true } // 5 from memory bank
    };
  }

  /**
   * Create schema for detailed timeline data
   * Based on Redis Sorted Sets with timestamps
   * @returns {Object} Parquet schema for timeline
   */
  createTimelineSchema() {
    return {
      // User and project identification
      userId: { type: 'UTF8', optional: false },
      projectId: { type: 'UTF8', optional: false },
      
      // Timeline specific data
      timestamp: { type: 'TIMESTAMP_MILLIS', optional: false }, // Access timestamp
      timestampMs: { type: 'INT64', optional: false }, // Raw timestamp for sorting
      sequenceNumber: { type: 'INT32', optional: true }, // Order within timeline
      
      // Access patterns
      accessDuration: { type: 'INT32', optional: true }, // Time between accesses
      accessFrequency: { type: 'FLOAT', optional: true }, // Accesses per hour
      
      // Metadata
      extractedAt: { type: 'TIMESTAMP_MILLIS', optional: false },
      dataType: { type: 'UTF8', optional: false }, // 'project_timeline'
      redisKey: { type: 'UTF8', optional: false },
      
      // Partitioning
      date: { type: 'UTF8', optional: false },
      hour: { type: 'INT32', optional: false },
      
      // Behavioral analysis (from memory bank suspicious detection)
      isWithinSuspiciousWindow: { type: 'BOOLEAN', optional: true },
      cumulativeAccessCount: { type: 'INT32', optional: true }
    };
  }

  /**
   * Create schema for user block data
   * Based on Redis block structure from memory bank
   * @returns {Object} Parquet schema for blocks
   */
  createBlockSchema() {
    return {
      // User identification
      userId: { type: 'UTF8', optional: false },
      
      // Block information (from memory bank block structure)
      blockedAt: { type: 'TIMESTAMP_MILLIS', optional: false },
      blockedUntil: { type: 'TIMESTAMP_MILLIS', optional: false },
      reason: { type: 'UTF8', optional: false }, // 'Suspicious behavior detected'
      duration: { type: 'INT32', optional: false }, // Hours (6 from memory bank)
      
      // Block status
      isActive: { type: 'BOOLEAN', optional: false }, // TTL > 0
      ttlSeconds: { type: 'INT32', optional: true }, // Remaining block time
      
      // Context from suspicious behavior (memory bank limits)
      triggerProjectCount: { type: 'INT32', optional: true }, // > 5 projects
      triggerTimeWindow: { type: 'INT32', optional: true }, // 1 hour
      
      // Metadata
      extractedAt: { type: 'TIMESTAMP_MILLIS', optional: false },
      dataType: { type: 'UTF8', optional: false }, // 'user_blocks'
      redisKey: { type: 'UTF8', optional: false },
      
      // Partitioning
      date: { type: 'UTF8', optional: false },
      hour: { type: 'INT32', optional: false },
      
      // Administrative fields
      blockType: { type: 'UTF8', optional: true }, // 'AUTOMATIC', 'MANUAL'
      severity: { type: 'UTF8', optional: true } // 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    };
  }

  /**
   * Convert timestamp string to milliseconds for Parquet
   * @param {string} isoString - ISO timestamp string
   * @returns {number} Timestamp in milliseconds
   */
  parseTimestampToMillis(isoString) {
    if (!isoString) return null;
    return new Date(isoString).getTime();
  }

  /**
   * Extract date and hour for partitioning
   * @param {string} isoString - ISO timestamp string
   * @returns {Object} Date and hour for partitioning
   */
  extractPartitionInfo(isoString) {
    if (!isoString) {
      const now = new Date();
      return {
        date: now.toISOString().split('T')[0],
        hour: now.getHours()
      };
    }
    
    const date = new Date(isoString);
    return {
      date: date.toISOString().split('T')[0], // YYYY-MM-DD
      hour: date.getHours() // 0-23
    };
  }

  /**
   * Categorize action type for better analytics
   * @param {string} action - Action from memory bank ACTION_TYPES
   * @returns {string} Action category
   */
  categorizeAction(action) {
    const categories = {
      // Authentication actions
      'LOGIN': 'AUTH',
      'LOGOUT': 'AUTH',
      
      // Project actions (from memory bank)
      'LIST_PROJECTS': 'PROJECT',
      'VIEW_PROJECT': 'PROJECT', 
      'CREATE_PROJECT': 'PROJECT',
      'UPDATE_PROJECT': 'PROJECT',
      'DELETE_PROJECT': 'PROJECT',
      'VIEW_PROJECT_DASHBOARD': 'PROJECT',
      
      // Portfolio actions (from memory bank)
      'LIST_PORTFOLIOS': 'PORTFOLIO',
      'VIEW_PORTFOLIO': 'PORTFOLIO',
      'CREATE_PORTFOLIO': 'PORTFOLIO', 
      'UPDATE_PORTFOLIO': 'PORTFOLIO',
      'DELETE_PORTFOLIO': 'PORTFOLIO',
      'VIEW_PORTFOLIO_DASHBOARD': 'PORTFOLIO',
      
      // User actions
      'LIST_USERS': 'USER',
      'VIEW_USER': 'USER',
      'VIEW_USER_PROFILE': 'USER',
      
      // System actions
      'USER_BLOCKED': 'SYSTEM',
      'USER_UNBLOCKED': 'SYSTEM'
    };
    
    return categories[action] || 'OTHER';
  }

  /**
   * Determine if access is suspicious based on memory bank limits
   * @param {number} projectCount - Number of unique projects accessed
   * @param {number} timeWindowHours - Time window in hours
   * @returns {boolean} True if suspicious
   */
  isSuspiciousAccess(projectCount, timeWindowHours = 1) {
    // From memory bank: SUSPICIOUS_PROJECT_LIMIT = 5, TIME_WINDOW_HOURS = 1
    const THRESHOLD = 5;
    return projectCount > THRESHOLD && timeWindowHours <= 1;
  }

  /**
   * Calculate access frequency for timeline analysis
   * @param {Array} timeline - Array of timeline entries
   * @returns {number} Accesses per hour
   */
  calculateAccessFrequency(timeline) {
    if (!timeline || timeline.length < 2) return 0;
    
    const timestamps = timeline.map(entry => entry.timestampMs).sort();
    const timeSpanMs = timestamps[timestamps.length - 1] - timestamps[0];
    const timeSpanHours = timeSpanMs / (1000 * 60 * 60);
    
    return timeSpanHours > 0 ? timeline.length / timeSpanHours : 0;
  }

  /**
   * Get compression option based on data type and size
   * @param {string} dataType - Type of data
   * @param {number} recordCount - Number of records
   * @returns {string} Recommended compression
   */
  getOptimalCompression(dataType, recordCount) {
    // Small datasets: SNAPPY (fast)
    if (recordCount < 1000) {
      return this.COMPRESSION_OPTIONS.SNAPPY;
    }
    
    // Large datasets: GZIP (better compression)
    if (recordCount > 10000) {
      return this.COMPRESSION_OPTIONS.GZIP;
    }
    
    // Timeline data: LZ4 (good for time series)
    if (dataType === 'project_timeline') {
      return this.COMPRESSION_OPTIONS.LZ4;
    }
    
    // Default: SNAPPY (balanced)
    return this.COMPRESSION_OPTIONS.SNAPPY;
  }

  /**
   * Validate schema compatibility with data
   * @param {string} schemaType - Type of schema (ACTIONS, PROJECT_ACCESS, etc.)
   * @param {Array} data - Data to validate
   * @returns {Object} Validation result
   */
  validateSchemaCompatibility(schemaType, data) {
    const schema = this.SCHEMAS[schemaType];
    if (!schema) {
      return { valid: false, errors: [`Unknown schema type: ${schemaType}`] };
    }
    
    const errors = [];
    const requiredFields = Object.entries(schema)
      .filter(([key, config]) => !config.optional)
      .map(([key]) => key);
    
    // Check sample record for required fields
    if (data.length > 0) {
      const sample = data[0];
      for (const field of requiredFields) {
        if (!(field in sample) || sample[field] === null || sample[field] === undefined) {
          errors.push(`Missing required field: ${field}`);
        }
      }
    }
    
    return {
      valid: errors.length === 0,
      errors: errors,
      requiredFields: requiredFields,
      totalRecords: data.length
    };
  }

  /**
   * Get schema for specific data type
   * @param {string} dataType - Data type identifier
   * @returns {Object} Parquet schema
   */
  getSchema(dataType) {
    const schemaMap = {
      'user_actions': this.SCHEMAS.ACTIONS,
      'project_access': this.SCHEMAS.PROJECT_ACCESS,
      'project_timeline': this.SCHEMAS.TIMELINE,
      'user_blocks': this.SCHEMAS.BLOCKS
    };
    
    return schemaMap[dataType] || null;
  }
}

module.exports = ParquetUtils;
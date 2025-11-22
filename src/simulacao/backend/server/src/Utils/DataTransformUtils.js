/**
 * Data Transformation Utilities for Audit Data Lake
 * PMO Estação da Luz - Backend Server
 * 
 * Responsible for:
 * - Transforming Redis data structures to Parquet-compatible format
 * - Data normalization and validation
 * - Schema enforcement and type conversion
 * - Following memory bank patterns for audit data transformation
 */

const ParquetUtils = require('./ParquetUtils');

class DataTransformUtils {
  constructor() {
    this.parquetUtils = new ParquetUtils();
    
    // Constants from memory bank investigation
    this.SUSPICIOUS_PROJECT_LIMIT = 5;
    this.TIME_WINDOW_HOURS = 1;
    this.BLOCK_DURATION_HOURS = 6;
  }

  /**
   * Transform user actions from Redis to Parquet format
   * @param {Array} redisActions - Raw actions from Redis
   * @param {Date} extractionTime - When the data was extracted
   * @returns {Array} Transformed actions for Parquet
   */
  transformUserActions(redisActions, extractionTime) {
    const extractedAt = extractionTime.getTime();
    
    return redisActions.map((action, index) => {
      // Parse action data (from memory bank structure)
      let actionData;
      try {
        actionData = typeof action === 'string' ? JSON.parse(action) : action;
      } catch (error) {
        // Handle malformed action data
        actionData = {
          action: 'UNKNOWN_ACTION',
          timestamp: new Date().toISOString(),
          userId: 'unknown',
          resourceId: null
        };
      }
      
      // Extract partition info
      const partitionInfo = this.parquetUtils.extractPartitionInfo(actionData.timestamp);
      
      // Transform to Parquet schema
      return {
        // Core action fields
        action: actionData.action || 'UNKNOWN_ACTION',
        resourceId: actionData.resourceId || null,
        userId: actionData.userId || 'unknown',
        
        // Timestamps
        timestamp: this.parquetUtils.parseTimestampToMillis(actionData.timestamp),
        extractedAt: extractedAt,
        
        // Metadata
        dataType: 'user_actions',
        redisKey: actionData.redisKey || `user_actions:${actionData.userId}:${index}`,
        
        // Partitioning
        date: partitionInfo.date,
        hour: partitionInfo.hour,
        
        // Additional context
        actionCategory: this.parquetUtils.categorizeAction(actionData.action),
        sessionContext: actionData.sessionId || null
      };
    });
  }

  /**
   * Transform project access data from Redis Sets to Parquet format
   * @param {Object} projectAccessData - Data from RedisService getProjectAccessData
   * @param {Date} extractionTime - When the data was extracted
   * @returns {Array} Transformed project access for Parquet
   */
  transformProjectAccess(projectAccessData, extractionTime) {
    const extractedAt = extractionTime.getTime();
    const result = [];
    
    // Process each user's project access data
    for (const [userId, accessInfo] of Object.entries(projectAccessData)) {
      const partitionInfo = this.parquetUtils.extractPartitionInfo(extractionTime.toISOString());
      
      // Extract project IDs from Set data
      const projectIds = Array.isArray(accessInfo.projects) 
        ? accessInfo.projects 
        : Array.from(accessInfo.projects || []);
      
      const uniqueProjectCount = projectIds.length;
      
      result.push({
        // User identification
        userId: userId,
        
        // Project access data
        projectIds: JSON.stringify(projectIds), // Store as JSON string
        uniqueProjectCount: uniqueProjectCount,
        
        // Time window information
        windowType: 'hourly_access',
        ttlSeconds: accessInfo.ttl || null,
        
        // Timestamps
        extractedAt: extractedAt,
        windowStart: accessInfo.windowStart ? 
          this.parquetUtils.parseTimestampToMillis(accessInfo.windowStart) : null,
        windowEnd: accessInfo.windowEnd ? 
          this.parquetUtils.parseTimestampToMillis(accessInfo.windowEnd) : null,
        
        // Metadata
        dataType: 'project_access',
        redisKey: accessInfo.redisKey || `project_access:${userId}`,
        
        // Partitioning
        date: partitionInfo.date,
        hour: partitionInfo.hour,
        
        // Suspicious behavior analysis
        isSuspicious: this.parquetUtils.isSuspiciousAccess(uniqueProjectCount, this.TIME_WINDOW_HOURS),
        suspiciousThreshold: this.SUSPICIOUS_PROJECT_LIMIT
      });
    }
    
    return result;
  }

  /**
   * Transform timeline data from Redis Sorted Sets to Parquet format
   * @param {Object} timelineData - Data from RedisService getTimelines
   * @param {Date} extractionTime - When the data was extracted
   * @returns {Array} Transformed timeline for Parquet
   */
  transformTimeline(timelineData, extractionTime) {
    const extractedAt = extractionTime.getTime();
    const result = [];
    
    // Process each user's timeline data
    for (const [userId, userTimelines] of Object.entries(timelineData)) {
      
      // Process each project timeline for the user
      for (const [projectId, timelineEntries] of Object.entries(userTimelines)) {
        
        // Sort timeline entries by timestamp
        const sortedEntries = Array.isArray(timelineEntries) 
          ? timelineEntries.sort((a, b) => a.timestampMs - b.timestampMs)
          : [];
        
        // Calculate frequency for this timeline
        const accessFrequency = this.parquetUtils.calculateAccessFrequency(sortedEntries);
        
        // Transform each timeline entry
        sortedEntries.forEach((entry, index) => {
          const partitionInfo = this.parquetUtils.extractPartitionInfo(entry.timestamp);
          
          // Calculate access duration (time since previous access)
          let accessDuration = null;
          if (index > 0) {
            accessDuration = Math.floor(
              (entry.timestampMs - sortedEntries[index - 1].timestampMs) / (1000 * 60)
            ); // Duration in minutes
          }
          
          result.push({
            // User and project identification
            userId: userId,
            projectId: projectId,
            
            // Timeline specific data
            timestamp: this.parquetUtils.parseTimestampToMillis(entry.timestamp),
            timestampMs: entry.timestampMs,
            sequenceNumber: index + 1,
            
            // Access patterns
            accessDuration: accessDuration,
            accessFrequency: parseFloat(accessFrequency.toFixed(2)),
            
            // Metadata
            extractedAt: extractedAt,
            dataType: 'project_timeline',
            redisKey: entry.redisKey || `timeline:${userId}:${projectId}`,
            
            // Partitioning
            date: partitionInfo.date,
            hour: partitionInfo.hour,
            
            // Behavioral analysis
            isWithinSuspiciousWindow: this.isWithinSuspiciousWindow(entry.timestampMs, sortedEntries),
            cumulativeAccessCount: index + 1
          });
        });
      }
    }
    
    return result;
  }

  /**
   * Transform block data from Redis to Parquet format
   * @param {Object} blockData - Data from RedisService getBlockedUsers
   * @param {Date} extractionTime - When the data was extracted
   * @returns {Array} Transformed blocks for Parquet
   */
  transformBlocks(blockData, extractionTime) {
    const extractedAt = extractionTime.getTime();
    const result = [];
    
    for (const [userId, blockInfo] of Object.entries(blockData)) {
      const partitionInfo = this.parquetUtils.extractPartitionInfo(blockInfo.blockedAt);
      
      // Parse block information
      const blockedAt = this.parquetUtils.parseTimestampToMillis(blockInfo.blockedAt);
      const blockedUntil = this.parquetUtils.parseTimestampToMillis(blockInfo.blockedUntil);
      const duration = Math.floor((blockedUntil - blockedAt) / (1000 * 60 * 60)); // Hours
      
      result.push({
        // User identification
        userId: userId,
        
        // Block information
        blockedAt: blockedAt,
        blockedUntil: blockedUntil,
        reason: blockInfo.reason || 'Suspicious behavior detected',
        duration: duration,
        
        // Block status
        isActive: blockInfo.ttl > 0,
        ttlSeconds: blockInfo.ttl || null,
        
        // Context from suspicious behavior
        triggerProjectCount: blockInfo.triggerProjectCount || null,
        triggerTimeWindow: this.TIME_WINDOW_HOURS,
        
        // Metadata
        extractedAt: extractedAt,
        dataType: 'user_blocks',
        redisKey: blockInfo.redisKey || `blocked_user:${userId}`,
        
        // Partitioning
        date: partitionInfo.date,
        hour: partitionInfo.hour,
        
        // Administrative fields
        blockType: blockInfo.blockType || 'AUTOMATIC',
        severity: this.calculateBlockSeverity(blockInfo)
      });
    }
    
    return result;
  }

  /**
   * Check if access is within suspicious time window
   * @param {number} timestampMs - Current access timestamp
   * @param {Array} allEntries - All timeline entries for context
   * @returns {boolean} True if within suspicious window
   */
  isWithinSuspiciousWindow(timestampMs, allEntries) {
    const windowMs = this.TIME_WINDOW_HOURS * 60 * 60 * 1000; // 1 hour in ms
    const windowStart = timestampMs - windowMs;
    
    // Count accesses within the window
    const accessesInWindow = allEntries.filter(entry => 
      entry.timestampMs >= windowStart && entry.timestampMs <= timestampMs
    ).length;
    
    return accessesInWindow > this.SUSPICIOUS_PROJECT_LIMIT;
  }

  /**
   * Calculate block severity based on trigger conditions
   * @param {Object} blockInfo - Block information
   * @returns {string} Severity level
   */
  calculateBlockSeverity(blockInfo) {
    const projectCount = blockInfo.triggerProjectCount || 0;
    const duration = blockInfo.duration || this.BLOCK_DURATION_HOURS;
    
    // Severity based on project count and block duration
    if (projectCount > 20 || duration > 24) {
      return 'CRITICAL';
    } else if (projectCount > 10 || duration > 12) {
      return 'HIGH';
    } else if (projectCount > 5 || duration > 6) {
      return 'MEDIUM';
    } else {
      return 'LOW';
    }
  }

  /**
   * Clean and normalize extracted data for consistent formatting
   * @param {Array} rawData - Raw extracted data
   * @param {string} dataType - Type of data being cleaned
   * @returns {Array} Cleaned and normalized data
   */
  cleanAndNormalizeData(rawData, dataType) {
    if (!Array.isArray(rawData)) {
      return [];
    }
    
    return rawData.filter(record => {
      // Remove null or invalid records
      if (!record || typeof record !== 'object') {
        return false;
      }
      
      // Data type specific validation
      switch (dataType) {
        case 'user_actions':
          return record.userId && record.action;
          
        case 'project_access':
          return record.userId && record.uniqueProjectCount >= 0;
          
        case 'project_timeline':
          return record.userId && record.projectId && record.timestamp;
          
        case 'user_blocks':
          return record.userId && record.blockedAt;
          
        default:
          return true;
      }
    }).map(record => {
      // Normalize string fields
      const normalized = { ...record };
      
      if (normalized.userId) {
        normalized.userId = String(normalized.userId).trim();
      }
      
      if (normalized.dataType) {
        normalized.dataType = String(normalized.dataType).toLowerCase();
      }
      
      // Ensure numeric fields are properly typed
      if (normalized.uniqueProjectCount !== undefined) {
        normalized.uniqueProjectCount = parseInt(normalized.uniqueProjectCount) || 0;
      }
      
      if (normalized.ttlSeconds !== undefined && normalized.ttlSeconds !== null) {
        normalized.ttlSeconds = parseInt(normalized.ttlSeconds) || 0;
      }
      
      return normalized;
    });
  }

  /**
   * Validate transformed data before Parquet conversion
   * @param {Array} transformedData - Data after transformation
   * @param {string} dataType - Type of data being validated
   * @returns {Object} Validation result with statistics
   */
  validateTransformedData(transformedData, dataType) {
    const schema = this.parquetUtils.getSchema(dataType);
    if (!schema) {
      return {
        valid: false,
        errors: [`Unknown data type: ${dataType}`],
        stats: {}
      };
    }
    
    const schemaValidation = this.parquetUtils.validateSchemaCompatibility(
      this.getSchemaType(dataType), 
      transformedData
    );
    
    // Calculate statistics
    const stats = {
      totalRecords: transformedData.length,
      uniqueUsers: new Set(transformedData.map(r => r.userId)).size,
      dateRange: this.calculateDateRange(transformedData),
      suspiciousRecords: transformedData.filter(r => 
        r.isSuspicious || r.isWithinSuspiciousWindow
      ).length
    };
    
    return {
      valid: schemaValidation.valid,
      errors: schemaValidation.errors,
      stats: stats
    };
  }

  /**
   * Get schema type mapping for validation
   * @param {string} dataType - Data type identifier
   * @returns {string} Schema type for ParquetUtils
   */
  getSchemaType(dataType) {
    const mapping = {
      'user_actions': 'ACTIONS',
      'project_access': 'PROJECT_ACCESS',
      'project_timeline': 'TIMELINE',
      'user_blocks': 'BLOCKS'
    };
    
    return mapping[dataType] || 'ACTIONS';
  }

  /**
   * Calculate date range for statistics
   * @param {Array} data - Transformed data
   * @returns {Object} Date range information
   */
  calculateDateRange(data) {
    if (data.length === 0) {
      return { start: null, end: null, days: 0 };
    }
    
    const dates = data.map(r => r.date).filter(d => d).sort();
    const uniqueDates = [...new Set(dates)];
    
    return {
      start: uniqueDates[0] || null,
      end: uniqueDates[uniqueDates.length - 1] || null,
      days: uniqueDates.length
    };
  }
}

module.exports = DataTransformUtils;
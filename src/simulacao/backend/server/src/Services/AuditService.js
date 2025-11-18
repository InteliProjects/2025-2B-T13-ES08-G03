/**
 * Audit Service for Data Lake ETL Operations
 * PMO Estação da Luz - Backend Server
 * 
 * Responsible for:
 * - Extracting data from Redis (user actions, project access, blocks)
 * - Transforming data to structured formats (Parquet)
 * - Loading data to MinIO storage
 * - Managing audit data lifecycle and cleanup
 */

const BaseService = require('./BaseService');
const RedisService = require('./RedisService');
const { minioClient } = require('../Infrastructure/minio');
const fs = require('fs-extra');

class AuditService extends BaseService {
  constructor() {
    super(); // AuditService doesn't use traditional repository pattern
    
    this.redisService = new RedisService();
    this.minioClient = minioClient;
    
    // Audit Configuration
    this.AUDIT_CONFIG = {
      BATCH_SIZE: 1000, // Process Redis keys in batches
      RETENTION_DAYS: 365, // Data retention period
      BUCKETS: {
        ACTIONS: 'audit-actions',
        PROJECTS: 'audit-projects', 
        BLOCKS: 'audit-blocks',
        GENERAL: 'audit-data'
      },
      DATA_TYPES: {
        ACTIONS: 'user_actions',
        PROJECT_ACCESS: 'project_access',
        PROJECT_TIMELINE: 'project_timeline',
        USER_BLOCKS: 'user_blocks'
      }
    };
  }

  /**
   * Extract all user actions from Redis
   * @returns {Promise<Array>} Array of user actions with metadata
   */
  async extractUserActions() {
    try {
      console.log('🔄 Extracting user actions from Redis...');
      
      // Get all user action keys using pattern scan
      const actionKeys = await this._scanRedisKeys('user:*:actions');
      console.log(`📊 Found ${actionKeys.length} user action keys`);
      
      const allActions = [];
      let processedCount = 0;
      
      // Process keys in batches to avoid memory issues
      for (let i = 0; i < actionKeys.length; i += this.AUDIT_CONFIG.BATCH_SIZE) {
        const batch = actionKeys.slice(i, i + this.AUDIT_CONFIG.BATCH_SIZE);
        
        for (const key of batch) {
          const userId = this._extractUserIdFromKey(key);
          
          // Get all actions for this user (max 100 as per RedisService)
          const actions = await this.redisService.redis.lrange(key, 0, -1);
          
          for (const actionStr of actions) {
            try {
              const action = JSON.parse(actionStr);
              allActions.push({
                ...action,
                userId: userId,
                extractedAt: new Date().toISOString(),
                dataType: this.AUDIT_CONFIG.DATA_TYPES.ACTIONS,
                redisKey: key
              });
              processedCount++;
            } catch (parseError) {
              console.warn(`⚠️ Failed to parse action from ${key}:`, parseError.message);
            }
          }
        }
        
        // Log progress for large datasets
        if (actionKeys.length > 10) {
          const progress = Math.round((i / actionKeys.length) * 100);
          console.log(`📈 Progress: ${progress}% (${processedCount} actions extracted)`);
        }
      }
      
      console.log(`✅ Extracted ${allActions.length} user actions`);
      return allActions;
      
    } catch (error) {
      console.error('❌ Error extracting user actions:', error);
      throw error;
    }
  }

  /**
   * Extract project access data from Redis
   * @returns {Promise<Array>} Array of project access data
   */
  async extractProjectAccess() {
    try {
      console.log('🔄 Extracting project access data from Redis...');
      
      // Get all project access keys
      const projectKeys = await this._scanRedisKeys('user:*:projects:hour');
      const timelineKeys = await this._scanRedisKeys('user:*:projects:hour:detail');
      
      console.log(`📊 Found ${projectKeys.length} project access keys and ${timelineKeys.length} timeline keys`);
      
      const allProjectData = [];
      
      // Process project access sets
      for (const key of projectKeys) {
        const userId = this._extractUserIdFromKey(key);
        const projects = await this.redisService.redis.smembers(key);
        const ttl = await this.redisService.redis.ttl(key);
        
        if (projects.length > 0) {
          allProjectData.push({
            userId: userId,
            projectIds: projects,
            uniqueProjectCount: projects.length,
            dataType: this.AUDIT_CONFIG.DATA_TYPES.PROJECT_ACCESS,
            extractedAt: new Date().toISOString(),
            redisKey: key,
            ttlSeconds: ttl,
            windowType: 'hourly_access'
          });
        }
      }
      
      // Process detailed timeline data
      for (const key of timelineKeys) {
        const userId = this._extractUserIdFromKey(key);
        
        // Get all timeline entries with scores (timestamps)
        const timelineData = await this.redisService.redis.zrange(key, 0, -1, 'WITHSCORES');
        
        if (timelineData.length > 0) {
          const timeline = this._parseTimelineData(timelineData);
          
          if (timeline.length > 0) {
            allProjectData.push({
              userId: userId,
              timeline: timeline,
              totalAccesses: timeline.length,
              dataType: this.AUDIT_CONFIG.DATA_TYPES.PROJECT_TIMELINE,
              extractedAt: new Date().toISOString(),
              redisKey: key,
              windowType: 'detailed_timeline'
            });
          }
        }
      }
      
      console.log(`✅ Extracted ${allProjectData.length} project access records`);
      return allProjectData;
      
    } catch (error) {
      console.error('❌ Error extracting project access data:', error);
      throw error;
    }
  }

  /**
   * Extract user block information from Redis
   * @returns {Promise<Array>} Array of user block data
   */
  async extractUserBlocks() {
    try {
      console.log('🔄 Extracting user block data from Redis...');
      
      const blockKeys = await this._scanRedisKeys('user:*:blocked');
      console.log(`📊 Found ${blockKeys.length} user block keys`);
      
      const allBlocks = [];
      
      for (const key of blockKeys) {
        const userId = this._extractUserIdFromKey(key);
        const blockDataStr = await this.redisService.redis.get(key);
        const ttl = await this.redisService.redis.ttl(key);
        
        if (blockDataStr) {
          try {
            const blockData = JSON.parse(blockDataStr);
            allBlocks.push({
              ...blockData,
              userId: userId,
              dataType: this.AUDIT_CONFIG.DATA_TYPES.USER_BLOCKS,
              extractedAt: new Date().toISOString(),
              redisKey: key,
              ttlSeconds: ttl,
              isActive: ttl > 0
            });
          } catch (parseError) {
            console.warn(`⚠️ Failed to parse block data from ${key}:`, parseError.message);
          }
        }
      }
      
      console.log(`✅ Extracted ${allBlocks.length} user block records`);
      return allBlocks;
      
    } catch (error) {
      console.error('❌ Error extracting user blocks:', error);
      throw error;
    }
  }

  /**
   * Extract all Redis data for audit (orchestrator method)
   * @returns {Promise<Object>} Object containing all extracted data
   */
  async extractAllRedisData() {
    try {
      console.log('🚀 Starting comprehensive Redis data extraction...');
      const startTime = Date.now();
      
      // Extract all data types in parallel for efficiency
      const [actions, projectData, blocks] = await Promise.all([
        this.extractUserActions(),
        this.extractProjectAccess(), 
        this.extractUserBlocks()
      ]);
      
      const extractionTime = Date.now() - startTime;
      const totalRecords = actions.length + projectData.length + blocks.length;
      
      const extractedData = {
        actions: actions,
        projectData: projectData,
        blocks: blocks,
        metadata: {
          extractedAt: new Date().toISOString(),
          extractionTimeMs: extractionTime,
          totalRecords: totalRecords,
          recordCounts: {
            actions: actions.length,
            projectAccess: projectData.filter(p => p.dataType === this.AUDIT_CONFIG.DATA_TYPES.PROJECT_ACCESS).length,
            projectTimeline: projectData.filter(p => p.dataType === this.AUDIT_CONFIG.DATA_TYPES.PROJECT_TIMELINE).length,
            userBlocks: blocks.length
          }
        }
      };
      
      console.log(`✅ Extraction complete! ${totalRecords} total records in ${extractionTime}ms`);
      console.log('📊 Breakdown:', extractedData.metadata.recordCounts);
      
      return extractedData;
      
    } catch (error) {
      console.error('❌ Error in comprehensive data extraction:', error);
      throw error;
    }
  }

  /**
   * Upload data to MinIO with proper organization
   * @param {Object} data - Extracted data object
   * @returns {Promise<Object>} Upload results
   */
  async uploadToMinio(data) {
    try {
      console.log('🔄 Uploading extracted data to MinIO...');
      const uploadResults = [];
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
      
      // Upload actions data
      if (data.actions && data.actions.length > 0) {
        const actionsFile = `actions-${timestamp}-${Date.now()}.json`;
        const actionsResult = await this._uploadToMinIOBucket(
          this.AUDIT_CONFIG.BUCKETS.ACTIONS,
          actionsFile,
          JSON.stringify(data.actions, null, 2),
          'application/json'
        );
        uploadResults.push(actionsResult);
      }
      
      // Upload project data
      if (data.projectData && data.projectData.length > 0) {
        const projectFile = `project-data-${timestamp}-${Date.now()}.json`;
        const projectResult = await this._uploadToMinIOBucket(
          this.AUDIT_CONFIG.BUCKETS.PROJECTS,
          projectFile,
          JSON.stringify(data.projectData, null, 2),
          'application/json'
        );
        uploadResults.push(projectResult);
      }
      
      // Upload blocks data
      if (data.blocks && data.blocks.length > 0) {
        const blocksFile = `blocks-${timestamp}-${Date.now()}.json`;
        const blocksResult = await this._uploadToMinIOBucket(
          this.AUDIT_CONFIG.BUCKETS.BLOCKS,
          blocksFile,
          JSON.stringify(data.blocks, null, 2),
          'application/json'
        );
        uploadResults.push(blocksResult);
      }
      
      // Upload metadata
      const metadataFile = `metadata-${timestamp}-${Date.now()}.json`;
      const metadataResult = await this._uploadToMinIOBucket(
        this.AUDIT_CONFIG.BUCKETS.GENERAL,
        metadataFile,
        JSON.stringify(data.metadata, null, 2),
        'application/json'
      );
      uploadResults.push(metadataResult);
      
      console.log(`✅ Successfully uploaded ${uploadResults.length} files to MinIO`);
      return {
        success: true,
        uploadCount: uploadResults.length,
        files: uploadResults,
        timestamp: timestamp
      };
      
    } catch (error) {
      console.error('❌ Error uploading to MinIO:', error);
      throw error;
    }
  }

  /**
   * Clean up Redis data after successful upload
   * @param {Object} extractedData - Data that was successfully uploaded
   * @returns {Promise<Object>} Cleanup results
   */
  async cleanupRedis(extractedData) {
    try {
      console.log('🔄 Starting Redis cleanup after successful upload...');
      
      const cleanupResults = {
        deletedKeys: [],
        errors: [],
        totalCleaned: 0
      };
      
      // Collect all unique Redis keys from extracted data
      const keysToDelete = new Set();
      
      // Add keys from actions
      extractedData.actions?.forEach(action => {
        if (action.redisKey) keysToDelete.add(action.redisKey);
      });
      
      // Add keys from project data
      extractedData.projectData?.forEach(project => {
        if (project.redisKey) keysToDelete.add(project.redisKey);
      });
      
      // Add keys from blocks
      extractedData.blocks?.forEach(block => {
        if (block.redisKey) keysToDelete.add(block.redisKey);
      });
      
      console.log(`🗑️ Preparing to clean ${keysToDelete.size} Redis keys`);
      
      // Delete keys in batches
      const keysArray = Array.from(keysToDelete);
      for (let i = 0; i < keysArray.length; i += this.AUDIT_CONFIG.BATCH_SIZE) {
        const batch = keysArray.slice(i, i + this.AUDIT_CONFIG.BATCH_SIZE);
        
        for (const key of batch) {
          try {
            const deleted = await this.redisService.redis.del(key);
            if (deleted > 0) {
              cleanupResults.deletedKeys.push(key);
              cleanupResults.totalCleaned++;
            }
          } catch (error) {
            console.warn(`⚠️ Failed to delete key ${key}:`, error.message);
            cleanupResults.errors.push({ key, error: error.message });
          }
        }
      }
      
      console.log(`✅ Redis cleanup complete! Deleted ${cleanupResults.totalCleaned} keys`);
      if (cleanupResults.errors.length > 0) {
        console.warn(`⚠️ ${cleanupResults.errors.length} cleanup errors encountered`);
      }
      
      return cleanupResults;
      
    } catch (error) {
      console.error('❌ Error during Redis cleanup:', error);
      throw error;
    }
  }

  // ===== PRIVATE HELPER METHODS =====

  /**
   * Scan Redis for keys matching pattern
   * @param {string} pattern - Redis key pattern
   * @returns {Promise<Array>} Array of matching keys
   * @private
   */
  async _scanRedisKeys(pattern) {
    const keys = [];
    let cursor = '0';
    
    do {
      const result = await this.redisService.redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = result[0];
      keys.push(...result[1]);
    } while (cursor !== '0');
    
    return keys;
  }

  /**
   * Extract userId from Redis key
   * @param {string} key - Redis key in format user:{userId}:...
   * @returns {string} User ID
   * @private
   */
  _extractUserIdFromKey(key) {
    const parts = key.split(':');
    return parts[1]; // user:{userId}:... -> parts[1] is userId
  }

  /**
   * Parse timeline data from Redis ZRANGE results
   * @param {Array} timelineData - Raw timeline data from Redis
   * @returns {Array} Parsed timeline
   * @private
   */
  _parseTimelineData(timelineData) {
    const timeline = [];
    for (let i = 0; i < timelineData.length; i += 2) {
      const entry = timelineData[i];
      const timestamp = parseInt(timelineData[i + 1]);
      const [projectId] = entry.split(':');
      
      timeline.push({
        projectId,
        timestamp: new Date(timestamp).toISOString(),
        timestampMs: timestamp
      });
    }
    return timeline.sort((a, b) => a.timestampMs - b.timestampMs);
  }

  /**
   * Upload data to specific MinIO bucket
   * @param {string} bucketName - Target bucket name
   * @param {string} fileName - File name
   * @param {string} data - Data to upload
   * @param {string} contentType - Content type
   * @returns {Promise<Object>} Upload result
   * @private
   */
  async _uploadToMinIOBucket(bucketName, fileName, data, contentType) {
    try {
      // Ensure bucket exists
      const bucketExists = await this.minioClient.bucketExists(bucketName);
      if (!bucketExists) {
        await this.minioClient.makeBucket(bucketName);
        console.log(`📦 Created bucket: ${bucketName}`);
      }
      
      // Upload file
      const buffer = Buffer.from(data, 'utf8');
      await this.minioClient.putObject(bucketName, fileName, buffer, {
        'Content-Type': contentType
      });
      
      console.log(`✅ Uploaded ${fileName} to ${bucketName}`);
      
      return {
        bucket: bucketName,
        fileName: fileName,
        size: buffer.length,
        uploadedAt: new Date().toISOString()
      };
      
    } catch (error) {
      console.error(`❌ Failed to upload ${fileName} to ${bucketName}:`, error);
      throw error;
    }
  }

  /**
   * Get audit statistics and status
   * @returns {Promise<Object>} Audit statistics
   */
  async getAuditStats() {
    try {
      // Count current Redis data
      const actionKeys = await this._scanRedisKeys('user:*:actions');
      const projectKeys = await this._scanRedisKeys('user:*:projects:hour');
      const blockKeys = await this._scanRedisKeys('user:*:blocked');
      
      // Get MinIO bucket stats
      const bucketStats = {};
      for (const [key, bucketName] of Object.entries(this.AUDIT_CONFIG.BUCKETS)) {
        try {
          const bucketExists = await this.minioClient.bucketExists(bucketName);
          bucketStats[bucketName] = { exists: bucketExists, files: 0 };
          
          if (bucketExists) {
            const objects = [];
            const stream = this.minioClient.listObjects(bucketName, '', true);
            
            await new Promise((resolve, reject) => {
              stream.on('data', obj => objects.push(obj));
              stream.on('end', resolve);
              stream.on('error', reject);
            });
            
            bucketStats[bucketName].files = objects.length;
          }
        } catch (error) {
          bucketStats[bucketName] = { exists: false, error: error.message };
        }
      }
      
      return {
        redis: {
          actionKeys: actionKeys.length,
          projectKeys: projectKeys.length,
          blockKeys: blockKeys.length,
          total: actionKeys.length + projectKeys.length + blockKeys.length
        },
        minio: {
          buckets: bucketStats
        },
        generatedAt: new Date().toISOString()
      };
      
    } catch (error) {
      console.error('❌ Error getting audit stats:', error);
      throw error;
    }
  }

  /**
   * Upload file to MinIO bucket
   * @param {string} filePath - Path to file to upload
   * @param {string} bucketName - Destination bucket
   * @param {string} fileName - Name for file in bucket
   * @returns {Object} Upload result
   */
  async uploadFileToMinio(filePath, bucketName, fileName) {
    try {
      console.log(`🔄 Uploading file ${fileName} to ${bucketName}...`);
      
      // Check if file exists
      const fileExists = await fs.pathExists(filePath);
      if (!fileExists) {
        throw new Error(`File not found: ${filePath}`);
      }
      
      // Read file content
      const fileContent = await fs.readFile(filePath);
      
      // Upload to bucket
      const result = await this._uploadToMinIOBucket(bucketName, fileName, fileContent, 'application/json');
      
      console.log(`✅ File uploaded successfully: ${bucketName}/${fileName}`);
      
      return result;
      
    } catch (error) {
      console.error(`❌ Error uploading file to MinIO: ${error.message}`);
      throw error;
    }
  }
}

module.exports = AuditService;
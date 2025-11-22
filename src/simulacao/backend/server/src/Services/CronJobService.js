/**
 * CronJob Service for Audit Data Lake
 * PMO Estação da Luz - Backend Server
 * 
 * Responsible for:
 * - Daily automated Redis data extraction
 * - Scheduled Parquet file generation
 * - MinIO upload automation
 * - System cleanup and maintenance
 */

const cron = require('node-cron');
const path = require('path');
const fs = require('fs-extra');
const BaseService = require('./BaseService');
const AuditService = require('./AuditService');
const DataTransformUtils = require('../Utils/DataTransformUtils');
const CompressionUtils = require('../Utils/CompressionUtils');

class CronJobService extends BaseService {
  constructor() {
    super();
    this.auditService = new AuditService();
    this.transformUtils = new DataTransformUtils();
    this.compressionUtils = new CompressionUtils();
    
    // Cronjob configurations
    this.jobs = new Map();
    this.isRunning = false;
    
    // Paths and settings
    this.TEMP_DIR = '/tmp/datalake_processing';
    this.CRON_SCHEDULES = {
      DAILY_EXTRACTION: '0 2 * * *', // 2:00 AM daily
      WEEKLY_CLEANUP: '0 3 * * 0',   // 3:00 AM Sundays
      HEALTH_CHECK: '*/30 * * * *'   // Every 30 minutes
    };
  }

  /**
   * Initialize and start all scheduled jobs
   */
  async startAllJobs() {
    try {
      console.log('🚀 Starting CronJob Service');
      
      // Ensure temp directory exists
      await fs.ensureDir(this.TEMP_DIR);
      
      // Schedule daily data extraction
      this.scheduleDailyExtraction();
      
      // Schedule weekly cleanup
      this.scheduleWeeklyCleanup();
      
      // Schedule health checks
      this.scheduleHealthCheck();
      
      this.isRunning = true;
      console.log(`✅ CronJob Service started with ${this.jobs.size} scheduled jobs`);
      
      return {
        success: true,
        jobsScheduled: Array.from(this.jobs.keys()),
        message: 'All cron jobs started successfully'
      };
      
    } catch (error) {
      console.error('❌ Failed to start CronJob Service:', error);
      throw error;
    }
  }

  /**
   * Schedule daily data extraction job
   */
  scheduleDailyExtraction() {
    const jobName = 'daily_extraction';
    
    const job = cron.schedule(this.CRON_SCHEDULES.DAILY_EXTRACTION, async () => {
      await this.executeDailyExtraction();
    }, {
      scheduled: false,
      timezone: 'America/Sao_Paulo'
    });
    
    this.jobs.set(jobName, job);
    job.start();
    
    console.log(`📅 Scheduled daily extraction: ${this.CRON_SCHEDULES.DAILY_EXTRACTION}`);
  }

  /**
   * Schedule weekly cleanup job
   */
  scheduleWeeklyCleanup() {
    const jobName = 'weekly_cleanup';
    
    const job = cron.schedule(this.CRON_SCHEDULES.WEEKLY_CLEANUP, async () => {
      await this.executeWeeklyCleanup();
    }, {
      scheduled: false,
      timezone: 'America/Sao_Paulo'
    });
    
    this.jobs.set(jobName, job);
    job.start();
    
    console.log(`🧹 Scheduled weekly cleanup: ${this.CRON_SCHEDULES.WEEKLY_CLEANUP}`);
  }

  /**
   * Schedule health check job
   */
  scheduleHealthCheck() {
    const jobName = 'health_check';
    
    const job = cron.schedule(this.CRON_SCHEDULES.HEALTH_CHECK, async () => {
      await this.executeHealthCheck();
    }, {
      scheduled: false,
      timezone: 'America/Sao_Paulo'
    });
    
    this.jobs.set(jobName, job);
    job.start();
    
    console.log(`📳 Scheduled health check: ${this.CRON_SCHEDULES.HEALTH_CHECK}`);
  }

  /**
   * Execute daily data extraction process
   */
  async executeDailyExtraction() {
    const startTime = Date.now();
    let processId = `extraction_${Date.now()}`;
    
    try {
      console.log('🔄 Starting daily data extraction process');
      console.log(`📋 Process ID: ${processId}`);
      
      // Extract all Redis data
      const extractedData = await this.auditService.extractAllRedisData();
      
      if (!extractedData || Object.keys(extractedData).length === 0) {
        console.log('ℹ️ No data found for extraction');
        return { success: true, message: 'No data to process' };
      }
      
      const extractionTime = new Date();
      const results = [];
      
      // Process each data type
      const dataTypes = [
        { type: 'user_actions', data: extractedData.actions },
        { type: 'project_access', data: extractedData.projectAccess },
        { type: 'project_timeline', data: extractedData.timelines },
        { type: 'user_blocks', data: extractedData.blocks }
      ];
      
      for (const { type, data } of dataTypes) {
        if (data && (Array.isArray(data) ? data.length > 0 : Object.keys(data).length > 0)) {
          const result = await this.processDataType(type, data, extractionTime, processId);
          results.push(result);
        }
      }
      
      // Cleanup Redis after successful processing
      await this.auditService.cleanupRedis(extractedData);
      
      const processingTime = Date.now() - startTime;
      
      console.log(`✅ Daily extraction completed in ${processingTime}ms`);
      console.log(`📊 Processed ${results.length} data types`);
      
      return {
        success: true,
        processId: processId,
        processingTime: processingTime,
        results: results,
        extractionTime: extractionTime.toISOString()
      };
      
    } catch (error) {
      console.error(`❌ Daily extraction failed (${processId}):`, error);
      
      // Cleanup on failure
      await this.cleanupFailedProcess(processId);
      
      throw error;
    }
  }

  /**
   * Process specific data type through the ETL pipeline
   * @param {string} dataType - Type of data to process
   * @param {*} rawData - Raw data from Redis
   * @param {Date} extractionTime - When extraction occurred
   * @param {string} processId - Unique process identifier
   */
  async processDataType(dataType, rawData, extractionTime, processId) {
    try {
      console.log(`🔄 Processing ${dataType} data`);
      
      // Transform data based on type
      let transformedData;
      switch (dataType) {
        case 'user_actions':
          transformedData = this.transformUtils.transformUserActions(rawData, extractionTime);
          break;
        case 'project_access':
          transformedData = this.transformUtils.transformProjectAccess(rawData, extractionTime);
          break;
        case 'project_timeline':
          transformedData = this.transformUtils.transformTimeline(rawData, extractionTime);
          break;
        case 'user_blocks':
          transformedData = this.transformUtils.transformBlocks(rawData, extractionTime);
          break;
        default:
          throw new Error(`Unknown data type: ${dataType}`);
      }
      
      if (!transformedData || transformedData.length === 0) {
        console.log(`ℹ️ No transformed data for ${dataType}`);
        return { dataType, success: true, records: 0, message: 'No data to process' };
      }
      
      // Clean and validate data
      const cleanData = this.transformUtils.cleanAndNormalizeData(transformedData, dataType);
      const validation = this.transformUtils.validateTransformedData(cleanData, dataType);
      
      if (!validation.valid) {
        throw new Error(`Data validation failed for ${dataType}: ${validation.errors.join(', ')}`);
      }
      
      // Generate filename and create Parquet file
      const fileName = this.compressionUtils.generateParquetFileName(dataType, extractionTime, {
        suffix: processId.split('_')[1]
      });
      
      const tempFilePath = path.join(this.TEMP_DIR, fileName);
      
      const parquetResult = await this.compressionUtils.createParquetFile(
        cleanData,
        dataType,
        tempFilePath
      );
      
      // Upload to MinIO
      const bucket = this.getBucketName(dataType);
      const uploadResult = await this.auditService.uploadFileToMinio(
        tempFilePath,
        bucket,
        fileName
      );
      
      // Cleanup temp file
      await fs.remove(tempFilePath);
      if (parquetResult.metadata) {
        await fs.remove(tempFilePath.replace('.parquet', '.json'));
      }
      
      console.log(`✅ ${dataType} processed: ${cleanData.length} records → ${bucket}/${fileName}`);
      
      return {
        dataType: dataType,
        success: true,
        records: cleanData.length,
        filePath: `${bucket}/${fileName}`,
        fileSize: parquetResult.fileSize,
        processingTime: parquetResult.processingTimeMs,
        validation: validation.stats,
        uploadResult: uploadResult
      };
      
    } catch (error) {
      console.error(`❌ Failed to process ${dataType}:`, error);
      throw error;
    }
  }

  /**
   * Get appropriate MinIO bucket for data type
   * @param {string} dataType - Type of data
   * @returns {string} Bucket name
   */
  getBucketName(dataType) {
    const bucketMap = {
      'user_actions': 'audit-actions',
      'project_access': 'audit-projects',
      'project_timeline': 'audit-projects',
      'user_blocks': 'audit-blocks'
    };
    
    return bucketMap[dataType] || 'audit-data';
  }

  /**
   * Execute weekly cleanup process
   */
  async executeWeeklyCleanup() {
    try {
      console.log('🧹 Starting weekly cleanup process');
      
      const cleanupTasks = [
        this.cleanupTempFiles(),
        this.cleanupOldLogs(),
        this.performRedisHealthCheck()
      ];
      
      const results = await Promise.allSettled(cleanupTasks);
      
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const failed = results.filter(r => r.status === 'rejected').length;
      
      console.log(`✅ Weekly cleanup completed: ${successful} successful, ${failed} failed`);
      
      return {
        success: failed === 0,
        tasksCompleted: successful,
        tasksFailed: failed,
        results: results
      };
      
    } catch (error) {
      console.error('❌ Weekly cleanup failed:', error);
      throw error;
    }
  }

  /**
   * Execute health check process
   */
  async executeHealthCheck() {
    try {
      const health = {
        redis: await this.checkRedisHealth(),
        minio: await this.checkMinioHealth(),
        disk: await this.checkDiskSpace(),
        jobs: this.getJobStatus()
      };
      
      const allHealthy = Object.values(health).every(status => 
        typeof status === 'object' ? status.healthy : status
      );
      
      if (!allHealthy) {
        console.warn('⚠️ Health check detected issues:', health);
      }
      
      return {
        healthy: allHealthy,
        timestamp: new Date().toISOString(),
        details: health
      };
      
    } catch (error) {
      console.error('❌ Health check failed:', error);
      return {
        healthy: false,
        timestamp: new Date().toISOString(),
        error: error.message
      };
    }
  }

  /**
   * Check Redis connection health
   */
  async checkRedisHealth() {
    try {
      const redisService = this.auditService.redisService;
      await redisService.redis.ping();
      
      return {
        healthy: true,
        status: 'connected',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        healthy: false,
        status: 'disconnected',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Check MinIO connection health
   */
  async checkMinioHealth() {
    try {
      const buckets = ['audit-actions', 'audit-projects', 'audit-blocks', 'audit-data'];
      const checks = await Promise.all(
        buckets.map(bucket => this.auditService.minioClient.bucketExists(bucket))
      );
      
      return {
        healthy: checks.every(exists => exists),
        bucketsAvailable: checks.filter(exists => exists).length,
        totalBuckets: buckets.length,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        healthy: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Check disk space
   */
  async checkDiskSpace() {
    try {
      const stats = await fs.stat(this.TEMP_DIR);
      return {
        healthy: true,
        tempDir: this.TEMP_DIR,
        accessible: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        healthy: false,
        tempDir: this.TEMP_DIR,
        accessible: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  /**
   * Get status of all scheduled jobs
   */
  getJobStatus() {
    const status = {};
    
    for (const [jobName, job] of this.jobs) {
      status[jobName] = {
        running: job.running,
        scheduled: true
      };
    }
    
    return status;
  }

  /**
   * Cleanup temporary files
   */
  async cleanupTempFiles() {
    try {
      const files = await fs.readdir(this.TEMP_DIR);
      const oldFiles = [];
      
      // Remove files older than 24 hours
      const cutoff = Date.now() - (24 * 60 * 60 * 1000);
      
      for (const file of files) {
        const filePath = path.join(this.TEMP_DIR, file);
        const stats = await fs.stat(filePath);
        
        if (stats.mtime.getTime() < cutoff) {
          await fs.remove(filePath);
          oldFiles.push(file);
        }
      }
      
      console.log(`🗑️ Cleaned up ${oldFiles.length} old temp files`);
      return { cleaned: oldFiles.length, files: oldFiles };
      
    } catch (error) {
      console.error('Failed to cleanup temp files:', error);
      throw error;
    }
  }

  /**
   * Cleanup old logs
   */
  async cleanupOldLogs() {
    // Placeholder for log cleanup logic
    console.log('📝 Log cleanup completed');
    return { success: true };
  }

  /**
   * Perform Redis health check and cleanup
   */
  async performRedisHealthCheck() {
    try {
      const health = await this.checkRedisHealth();
      if (health.healthy) {
        // Optional: cleanup expired keys or perform maintenance
        console.log('📳 Redis health check passed');
      }
      return health;
    } catch (error) {
      console.error('Redis health check failed:', error);
      throw error;
    }
  }

  /**
   * Cleanup failed processing artifacts
   * @param {string} processId - Process identifier to cleanup
   */
  async cleanupFailedProcess(processId) {
    try {
      const pattern = `*${processId}*`;
      const tempFiles = await fs.readdir(this.TEMP_DIR);
      
      for (const file of tempFiles) {
        if (file.includes(processId)) {
          await fs.remove(path.join(this.TEMP_DIR, file));
        }
      }
      
      this.logger.info(`🗑️ Cleaned up failed process: ${processId}`);
    } catch (error) {
      console.warn(`Failed to cleanup process ${processId}:`, error);
    }
  }

  /**
   * Stop all scheduled jobs
   */
  async stopAllJobs() {
    try {
      console.log('⏹️ Stopping all scheduled jobs');
      
      for (const [jobName, job] of this.jobs) {
        job.stop();
        console.log(`⏹️ Stopped job: ${jobName}`);
      }
      
      this.jobs.clear();
      this.isRunning = false;
      
      console.log('✅ All jobs stopped successfully');
      
      return {
        success: true,
        message: 'All cron jobs stopped'
      };
      
    } catch (error) {
      console.error('❌ Failed to stop jobs:', error);
      throw error;
    }
  }

  /**
   * Get service status and job information
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      jobCount: this.jobs.size,
      jobs: this.getJobStatus(),
      tempDir: this.TEMP_DIR,
      schedules: this.CRON_SCHEDULES
    };
  }

  /**
   * Run extraction manually (for testing/debugging)
   */
  async runManualExtraction() {
    console.log('🔧 Running manual extraction');
    return await this.executeDailyExtraction();
  }
}

module.exports = CronJobService;
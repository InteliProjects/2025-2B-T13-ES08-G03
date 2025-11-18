/**
 * Monitoring Service for Audit Data Lake
 * PMO Estação da Luz - Backend Server
 * 
 * Responsible for:
 * - System health monitoring and metrics
 * - Performance tracking and statistics
 * - Alert management and notifications
 * - Audit trail monitoring
 */

const BaseService = require('./BaseService');
const fs = require('fs-extra');
const path = require('path');

class MonitoringService extends BaseService {
  constructor() {
    super();
    
    // Monitoring configuration
    this.metrics = {
      extractions: new Map(),
      uploads: new Map(),
      errors: new Map(),
      performance: new Map()
    };
    
    // Thresholds and limits
    this.THRESHOLDS = {
      MAX_EXTRACTION_TIME: 300000, // 5 minutes
      MAX_FILE_SIZE: 100 * 1024 * 1024, // 100MB
      MAX_ERROR_RATE: 0.1, // 10%
      MIN_FREE_SPACE: 1024 * 1024 * 1024 // 1GB
    };
    
    // Metrics storage
    this.METRICS_FILE = '/tmp/datalake_metrics.json';
    this.STATS_RETENTION_DAYS = 30;
    
    // Initialize metrics
    this.initializeMetrics();
  }

  /**
   * Initialize monitoring service and load existing metrics
   */
  async initializeMetrics() {
    try {
      // Load existing metrics if available
      if (await fs.pathExists(this.METRICS_FILE)) {
        const savedMetrics = await fs.readJson(this.METRICS_FILE);
        this.loadMetricsFromStorage(savedMetrics);
      }
      
      console.log('📊 Monitoring Service initialized');
      
    } catch (error) {
      console.warn('Failed to load existing metrics:', error);
      // Continue with empty metrics
    }
  }

  /**
   * Record extraction metrics
   * @param {string} processId - Unique process identifier
   * @param {Object} extractionResult - Result from extraction process
   */
  recordExtraction(processId, extractionResult) {
    try {
      const metric = {
        processId: processId,
        timestamp: new Date().toISOString(),
        success: extractionResult.success,
        processingTime: extractionResult.processingTime,
        dataTypes: extractionResult.results ? extractionResult.results.length : 0,
        totalRecords: this.calculateTotalRecords(extractionResult.results),
        errorCount: extractionResult.results ? 
          extractionResult.results.filter(r => !r.success).length : 0
      };
      
      this.metrics.extractions.set(processId, metric);
      console.log(`📈 Recorded extraction metrics: ${processId}`);
      
      // Check thresholds
      this.checkExtractionThresholds(metric);
      
    } catch (error) {
      console.error('Failed to record extraction metrics:', error);
    }
  }

  /**
   * Record upload metrics
   * @param {string} fileName - Name of uploaded file
   * @param {Object} uploadResult - Result from upload process
   */
  recordUpload(fileName, uploadResult) {
    try {
      const metric = {
        fileName: fileName,
        timestamp: new Date().toISOString(),
        success: uploadResult.success,
        fileSize: uploadResult.size || 0,
        bucket: uploadResult.bucket,
        uploadTime: uploadResult.uploadTime || 0
      };
      
      this.metrics.uploads.set(fileName, metric);
      console.log(`📤 Recorded upload metrics: ${fileName}`);
      
      // Check file size threshold
      if (uploadResult.size > this.THRESHOLDS.MAX_FILE_SIZE) {
        this.recordAlert('FILE_SIZE_LARGE', {
          fileName: fileName,
          size: uploadResult.size,
          threshold: this.THRESHOLDS.MAX_FILE_SIZE
        });
      }
      
    } catch (error) {
      console.error('Failed to record upload metrics:', error);
    }
  }

  /**
   * Record error occurrence
   * @param {string} errorType - Type/category of error
   * @param {Error} error - Error object
   * @param {Object} context - Additional context
   */
  recordError(errorType, error, context = {}) {
    try {
      const errorKey = `${errorType}_${Date.now()}`;
      const metric = {
        errorType: errorType,
        message: error.message,
        stack: error.stack,
        timestamp: new Date().toISOString(),
        context: context
      };
      
      this.metrics.errors.set(errorKey, metric);
      console.error(`❌ Recorded error: ${errorType} - ${error.message}`);
      
      // Check error rate threshold
      this.checkErrorRate();
      
    } catch (metricError) {
      console.error('Failed to record error metrics:', metricError);
    }
  }

  /**
   * Record performance metrics
   * @param {string} operation - Name of operation
   * @param {number} duration - Duration in milliseconds
   * @param {Object} metadata - Additional performance metadata
   */
  recordPerformance(operation, duration, metadata = {}) {
    try {
      const performanceKey = `${operation}_${Date.now()}`;
      const metric = {
        operation: operation,
        duration: duration,
        timestamp: new Date().toISOString(),
        metadata: metadata
      };
      
      this.metrics.performance.set(performanceKey, metric);
      
      // Check performance thresholds
      if (operation === 'extraction' && duration > this.THRESHOLDS.MAX_EXTRACTION_TIME) {
        this.recordAlert('EXTRACTION_SLOW', {
          duration: duration,
          threshold: this.THRESHOLDS.MAX_EXTRACTION_TIME,
          operation: operation
        });
      }
      
    } catch (error) {
      console.error('Failed to record performance metrics:', error);
    }
  }

  /**
   * Get comprehensive system statistics
   * @param {number} days - Number of days to include in statistics
   * @returns {Object} System statistics
   */
  getSystemStatistics(days = 7) {
    try {
      const cutoff = new Date(Date.now() - (days * 24 * 60 * 60 * 1000));
      
      const stats = {
        timeRange: {
          days: days,
          start: cutoff.toISOString(),
          end: new Date().toISOString()
        },
        extractions: this.getExtractionStats(cutoff),
        uploads: this.getUploadStats(cutoff),
        errors: this.getErrorStats(cutoff),
        performance: this.getPerformanceStats(cutoff),
        health: this.getCurrentHealthStatus()
      };
      
      return stats;
      
    } catch (error) {
      console.error('Failed to generate system statistics:', error);
      throw error;
    }
  }

  /**
   * Get extraction statistics for time period
   * @param {Date} cutoff - Start date for statistics
   * @returns {Object} Extraction statistics
   */
  getExtractionStats(cutoff) {
    const recentExtractions = Array.from(this.metrics.extractions.values())
      .filter(e => new Date(e.timestamp) >= cutoff);
    
    const successful = recentExtractions.filter(e => e.success);
    const failed = recentExtractions.filter(e => !e.success);
    
    return {
      total: recentExtractions.length,
      successful: successful.length,
      failed: failed.length,
      successRate: recentExtractions.length > 0 ? 
        (successful.length / recentExtractions.length) : 0,
      averageProcessingTime: successful.length > 0 ?
        successful.reduce((sum, e) => sum + e.processingTime, 0) / successful.length : 0,
      totalRecords: successful.reduce((sum, e) => sum + e.totalRecords, 0),
      averageRecordsPerExtraction: successful.length > 0 ?
        successful.reduce((sum, e) => sum + e.totalRecords, 0) / successful.length : 0
    };
  }

  /**
   * Get upload statistics for time period
   * @param {Date} cutoff - Start date for statistics
   * @returns {Object} Upload statistics
   */
  getUploadStats(cutoff) {
    const recentUploads = Array.from(this.metrics.uploads.values())
      .filter(u => new Date(u.timestamp) >= cutoff);
    
    const successful = recentUploads.filter(u => u.success);
    const failed = recentUploads.filter(u => !u.success);
    
    return {
      total: recentUploads.length,
      successful: successful.length,
      failed: failed.length,
      successRate: recentUploads.length > 0 ? 
        (successful.length / recentUploads.length) : 0,
      totalSize: successful.reduce((sum, u) => sum + u.fileSize, 0),
      averageFileSize: successful.length > 0 ?
        successful.reduce((sum, u) => sum + u.fileSize, 0) / successful.length : 0,
      averageUploadTime: successful.length > 0 ?
        successful.reduce((sum, u) => sum + u.uploadTime, 0) / successful.length : 0,
      bucketDistribution: this.getBucketDistribution(successful)
    };
  }

  /**
   * Get error statistics for time period
   * @param {Date} cutoff - Start date for statistics
   * @returns {Object} Error statistics
   */
  getErrorStats(cutoff) {
    const recentErrors = Array.from(this.metrics.errors.values())
      .filter(e => new Date(e.timestamp) >= cutoff);
    
    const errorTypes = {};
    recentErrors.forEach(error => {
      errorTypes[error.errorType] = (errorTypes[error.errorType] || 0) + 1;
    });
    
    return {
      total: recentErrors.length,
      errorTypes: errorTypes,
      mostCommonError: Object.keys(errorTypes).length > 0 ?
        Object.entries(errorTypes).sort((a, b) => b[1] - a[1])[0][0] : null,
      errorRate: this.calculateCurrentErrorRate()
    };
  }

  /**
   * Get performance statistics for time period
   * @param {Date} cutoff - Start date for statistics
   * @returns {Object} Performance statistics
   */
  getPerformanceStats(cutoff) {
    const recentPerformance = Array.from(this.metrics.performance.values())
      .filter(p => new Date(p.timestamp) >= cutoff);
    
    const operations = {};
    recentPerformance.forEach(perf => {
      if (!operations[perf.operation]) {
        operations[perf.operation] = [];
      }
      operations[perf.operation].push(perf.duration);
    });
    
    const operationStats = {};
    for (const [operation, durations] of Object.entries(operations)) {
      operationStats[operation] = {
        count: durations.length,
        average: durations.reduce((sum, d) => sum + d, 0) / durations.length,
        min: Math.min(...durations),
        max: Math.max(...durations),
        median: this.calculateMedian(durations)
      };
    }
    
    return {
      totalOperations: recentPerformance.length,
      operations: operationStats,
      slowestOperation: this.findSlowestOperation(recentPerformance)
    };
  }

  /**
   * Get current health status
   * @returns {Object} Current health status
   */
  getCurrentHealthStatus() {
    const now = new Date();
    const last24h = new Date(now.getTime() - (24 * 60 * 60 * 1000));
    
    const recentExtractions = Array.from(this.metrics.extractions.values())
      .filter(e => new Date(e.timestamp) >= last24h);
    
    const recentErrors = Array.from(this.metrics.errors.values())
      .filter(e => new Date(e.timestamp) >= last24h);
    
    const errorRate = recentExtractions.length > 0 ?
      recentErrors.length / recentExtractions.length : 0;
    
    return {
      status: errorRate < this.THRESHOLDS.MAX_ERROR_RATE ? 'healthy' : 'degraded',
      errorRate: errorRate,
      lastExtraction: this.getLastExtractionTime(),
      uptime: process.uptime(),
      timestamp: now.toISOString()
    };
  }

  /**
   * Record system alert
   * @param {string} alertType - Type of alert
   * @param {Object} details - Alert details
   */
  recordAlert(alertType, details) {
    try {
      const alert = {
        type: alertType,
        details: details,
        timestamp: new Date().toISOString(),
        severity: this.getAlertSeverity(alertType)
      };
      
      console.warn(`🚨 Alert recorded: ${alertType}`, details);
      
      // In a real implementation, this could trigger notifications
      // (email, Slack, webhook, etc.)
      
    } catch (error) {
      console.error('Failed to record alert:', error);
    }
  }

  /**
   * Get alert severity level
   * @param {string} alertType - Type of alert
   * @returns {string} Severity level
   */
  getAlertSeverity(alertType) {
    const severityMap = {
      'EXTRACTION_SLOW': 'medium',
      'FILE_SIZE_LARGE': 'low',
      'HIGH_ERROR_RATE': 'high',
      'DISK_SPACE_LOW': 'high',
      'SERVICE_DOWN': 'critical'
    };
    
    return severityMap[alertType] || 'medium';
  }

  /**
   * Check extraction thresholds and generate alerts
   * @param {Object} metric - Extraction metric
   */
  checkExtractionThresholds(metric) {
    if (!metric.success) {
      this.recordAlert('EXTRACTION_FAILED', {
        processId: metric.processId,
        timestamp: metric.timestamp
      });
    }
    
    if (metric.processingTime > this.THRESHOLDS.MAX_EXTRACTION_TIME) {
      this.recordAlert('EXTRACTION_SLOW', {
        processId: metric.processId,
        duration: metric.processingTime,
        threshold: this.THRESHOLDS.MAX_EXTRACTION_TIME
      });
    }
  }

  /**
   * Check current error rate
   */
  checkErrorRate() {
    const rate = this.calculateCurrentErrorRate();
    if (rate > this.THRESHOLDS.MAX_ERROR_RATE) {
      this.recordAlert('HIGH_ERROR_RATE', {
        currentRate: rate,
        threshold: this.THRESHOLDS.MAX_ERROR_RATE
      });
    }
  }

  /**
   * Calculate current error rate
   * @returns {number} Error rate (0-1)
   */
  calculateCurrentErrorRate() {
    const last24h = new Date(Date.now() - (24 * 60 * 60 * 1000));
    
    const recentExtractions = Array.from(this.metrics.extractions.values())
      .filter(e => new Date(e.timestamp) >= last24h);
    
    const recentErrors = Array.from(this.metrics.errors.values())
      .filter(e => new Date(e.timestamp) >= last24h);
    
    return recentExtractions.length > 0 ? 
      recentErrors.length / recentExtractions.length : 0;
  }

  /**
   * Calculate total records from extraction results
   * @param {Array} results - Extraction results
   * @returns {number} Total records
   */
  calculateTotalRecords(results) {
    if (!Array.isArray(results)) return 0;
    return results.reduce((sum, result) => sum + (result.records || 0), 0);
  }

  /**
   * Get bucket distribution from uploads
   * @param {Array} uploads - Upload metrics
   * @returns {Object} Bucket distribution
   */
  getBucketDistribution(uploads) {
    const distribution = {};
    uploads.forEach(upload => {
      const bucket = upload.bucket || 'unknown';
      distribution[bucket] = (distribution[bucket] || 0) + 1;
    });
    return distribution;
  }

  /**
   * Calculate median value
   * @param {Array} numbers - Array of numbers
   * @returns {number} Median value
   */
  calculateMedian(numbers) {
    const sorted = [...numbers].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    
    return sorted.length % 2 !== 0 ? 
      sorted[mid] : 
      (sorted[mid - 1] + sorted[mid]) / 2;
  }

  /**
   * Find slowest operation
   * @param {Array} operations - Performance operations
   * @returns {Object} Slowest operation info
   */
  findSlowestOperation(operations) {
    if (operations.length === 0) return null;
    
    const slowest = operations.reduce((prev, current) => 
      prev.duration > current.duration ? prev : current
    );
    
    return {
      operation: slowest.operation,
      duration: slowest.duration,
      timestamp: slowest.timestamp
    };
  }

  /**
   * Get last extraction time
   * @returns {string} Last extraction timestamp or null
   */
  getLastExtractionTime() {
    const extractions = Array.from(this.metrics.extractions.values());
    if (extractions.length === 0) return null;
    
    const latest = extractions.reduce((prev, current) => 
      new Date(prev.timestamp) > new Date(current.timestamp) ? prev : current
    );
    
    return latest.timestamp;
  }

  /**
   * Load metrics from storage
   * @param {Object} savedMetrics - Previously saved metrics
   */
  loadMetricsFromStorage(savedMetrics) {
    try {
      if (savedMetrics.extractions) {
        savedMetrics.extractions.forEach(metric => {
          this.metrics.extractions.set(metric.processId, metric);
        });
      }
      
      if (savedMetrics.uploads) {
        savedMetrics.uploads.forEach(metric => {
          this.metrics.uploads.set(metric.fileName, metric);
        });
      }
      
      if (savedMetrics.errors) {
        savedMetrics.errors.forEach((metric, key) => {
          this.metrics.errors.set(key, metric);
        });
      }
      
      if (savedMetrics.performance) {
        savedMetrics.performance.forEach((metric, key) => {
          this.metrics.performance.set(key, metric);
        });
      }
      
      console.log('📥 Loaded metrics from storage');
      
    } catch (error) {
      console.warn('Failed to load metrics from storage:', error);
    }
  }

  /**
   * Save metrics to storage
   */
  async saveMetricsToStorage() {
    try {
      const metricsData = {
        extractions: Array.from(this.metrics.extractions.values()),
        uploads: Array.from(this.metrics.uploads.values()),
        errors: Array.from(this.metrics.errors.entries()),
        performance: Array.from(this.metrics.performance.entries()),
        savedAt: new Date().toISOString()
      };
      
      await fs.writeJson(this.METRICS_FILE, metricsData);
      console.log('💾 Saved metrics to storage');
      
    } catch (error) {
      console.error('Failed to save metrics to storage:', error);
    }
  }

  /**
   * Clean old metrics beyond retention period
   */
  async cleanOldMetrics() {
    try {
      const cutoff = new Date(Date.now() - (this.STATS_RETENTION_DAYS * 24 * 60 * 60 * 1000));
      
      let cleaned = 0;
      
      // Clean extractions
      for (const [key, metric] of this.metrics.extractions) {
        if (new Date(metric.timestamp) < cutoff) {
          this.metrics.extractions.delete(key);
          cleaned++;
        }
      }
      
      // Clean uploads
      for (const [key, metric] of this.metrics.uploads) {
        if (new Date(metric.timestamp) < cutoff) {
          this.metrics.uploads.delete(key);
          cleaned++;
        }
      }
      
      // Clean errors
      for (const [key, metric] of this.metrics.errors) {
        if (new Date(metric.timestamp) < cutoff) {
          this.metrics.errors.delete(key);
          cleaned++;
        }
      }
      
      // Clean performance
      for (const [key, metric] of this.metrics.performance) {
        if (new Date(metric.timestamp) < cutoff) {
          this.metrics.performance.delete(key);
          cleaned++;
        }
      }
      
      console.log(`🗑️ Cleaned ${cleaned} old metrics beyond ${this.STATS_RETENTION_DAYS} days`);
      
      return { cleaned: cleaned };
      
    } catch (error) {
      console.error('Failed to clean old metrics:', error);
      throw error;
    }
  }

  /**
   * Get monitoring service status
   * @returns {Object} Service status
   */
  getServiceStatus() {
    return {
      active: true,
      metricsCount: {
        extractions: this.metrics.extractions.size,
        uploads: this.metrics.uploads.size,
        errors: this.metrics.errors.size,
        performance: this.metrics.performance.size
      },
      thresholds: this.THRESHOLDS,
      retentionDays: this.STATS_RETENTION_DAYS,
      lastSaved: this.lastSaveTime || null
    };
  }
}

module.exports = MonitoringService;
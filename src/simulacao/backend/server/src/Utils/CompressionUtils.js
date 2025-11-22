/**
 * Compression Utilities for Audit Data Lake
 * PMO Estação da Luz - Backend Server
 * 
 * Responsible for:
 * - Parquet file creation and compression optimization
 * - Batch processing and memory management
 * - File naming conventions and organization
 * - Following memory bank patterns for efficient data storage
 */

const fs = require('fs-extra');
const path = require('path');
const parquet = require('parquet-wasm');
const ParquetUtils = require('./ParquetUtils');

class CompressionUtils {
  constructor() {
    this.parquetUtils = new ParquetUtils();
    
    // Compression and batch settings
    this.DEFAULT_BATCH_SIZE = 1000;
    this.MAX_BATCH_SIZE = 10000;
    this.MIN_BATCH_SIZE = 100;
    
    // Memory management
    this.MAX_MEMORY_MB = 256; // 256MB per operation
    this.COMPRESSION_BUFFER_SIZE = 64 * 1024; // 64KB
    
    // File naming conventions
    this.FILE_EXTENSIONS = {
      PARQUET: '.parquet',
      TEMP: '.tmp',
      METADATA: '.json'
    };
  }

/**
 * Create Parquet file from transformed data (Simplified JSON Implementation)
 * @param {Array} data - Transformed audit data
 * @param {string} dataType - Type of data (user_actions, project_access, etc.)
 * @param {string} outputPath - Full path for output file
 * @param {Object} options - Compression and processing options
 * @returns {Object} Creation result with file info
 */
async createParquetFile(data, dataType, outputPath, options = {}) {
  try {
    const startTime = Date.now();
    
    // Validate inputs
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error(`Invalid or empty data for ${dataType}`);
    }
    
    const schema = this.parquetUtils.getSchema(dataType);
    if (!schema) {
      throw new Error(`Unknown data type: ${dataType}`);
    }
    
    // Prepare processing options
    const processOptions = {
      compression: options.compression || this.parquetUtils.getOptimalCompression(dataType, data.length),
      batchSize: this.calculateOptimalBatchSize(data.length, options.batchSize),
      enableStatistics: options.enableStatistics !== false,
      enableDictionary: options.enableDictionary !== false,
      ...options
    };
    
    // Ensure output directory exists
    await fs.ensureDir(path.dirname(outputPath));
    
    // For now, create JSON file instead of Parquet (fallback implementation)
    const jsonOutputPath = outputPath.replace('.parquet', '.json');
    
    // Process data in batches for memory efficiency
    let totalRecords = 0;
    let batchCount = 0;
    const processedData = [];
    
    // Process data in batches
    for (let i = 0; i < data.length; i += processOptions.batchSize) {
      const batch = data.slice(i, i + processOptions.batchSize);
      const processedBatch = await this.processBatch(batch, dataType, processOptions);
      
      processedData.push(...processedBatch);
      totalRecords += processedBatch.length;
      batchCount++;
      
      // Memory cleanup for large datasets
      if (batchCount % 10 === 0) {
        await this.performMemoryCleanup();
      }
    }
    
    // Create metadata structure
    const fileContent = {
      metadata: {
        dataType: dataType,
        schema: schema,
        compression: processOptions.compression,
        recordCount: totalRecords,
        batchCount: batchCount,
        createdAt: new Date().toISOString(),
        formatVersion: '1.0.0-json-fallback'
      },
      data: processedData
    };
    
    // Write JSON file (compressed structure)
    await fs.writeJson(jsonOutputPath, fileContent, { spaces: 0 });
    
    // Get file statistics
    const stats = await fs.stat(jsonOutputPath);
    const processingTime = Date.now() - startTime;
    
    // Create metadata file
    const metadata = await this.createMetadataFile(
      jsonOutputPath, 
      dataType, 
      totalRecords, 
      processOptions, 
      processingTime
    );
    
    console.log(`✅ Created JSON file (Parquet fallback): ${path.basename(jsonOutputPath)}`);
    console.log(`📊 Records: ${totalRecords}, Size: ${this.formatFileSize(stats.size)}`);
    
    return {
      success: true,
      filePath: jsonOutputPath,
      fileSize: stats.size,
      totalRecords: totalRecords,
      batchCount: batchCount,
      processingTimeMs: processingTime,
      compression: processOptions.compression,
      metadata: metadata,
      format: 'json-fallback'
    };
    
  } catch (error) {
    // Cleanup on failure
    await this.cleanupTempFiles(outputPath);
    
    throw new Error(`Failed to create data file: ${error.message}`);
  }
}  /**
   * Initialize Parquet writer with schema and options
   * @param {Object} schema - Parquet schema definition
   * @param {Object} options - Processing options
   * @returns {Object} Parquet writer instance
   */
  async initializeParquetWriter(schema, options) {
    try {
      // Convert schema to Parquet format
      const parquetSchema = this.convertSchemaToParquetFormat(schema);
      
      // Create writer with compression and options
      const writerOptions = {
        compression: options.compression,
        enableStatistics: options.enableStatistics,
        enableDictionary: options.enableDictionary,
        pageSize: 1024 * 1024, // 1MB pages
        rowGroupSize: 128 * 1024 * 1024 // 128MB row groups
      };
      
      return await parquet.WriterPropertiesBuilder.new()
        .setCompression(writerOptions.compression)
        .build();
        
    } catch (error) {
      throw new Error(`Failed to initialize Parquet writer: ${error.message}`);
    }
  }

  /**
   * Convert schema definition to Parquet format
   * @param {Object} schema - Schema from ParquetUtils
   * @returns {Object} Parquet-compatible schema
   */
  convertSchemaToParquetFormat(schema) {
    const parquetFields = [];
    
    for (const [fieldName, fieldConfig] of Object.entries(schema)) {
      const field = {
        name: fieldName,
        type: this.mapTypeToParquet(fieldConfig.type),
        optional: fieldConfig.optional || false
      };
      
      parquetFields.push(field);
    }
    
    return {
      fields: parquetFields
    };
  }

  /**
   * Map data types to Parquet format
   * @param {string} type - Original type
   * @returns {string} Parquet type
   */
  mapTypeToParquet(type) {
    const typeMapping = {
      'UTF8': 'BYTE_ARRAY',
      'INT32': 'INT32',
      'INT64': 'INT64', 
      'FLOAT': 'FLOAT',
      'DOUBLE': 'DOUBLE',
      'BOOLEAN': 'BOOLEAN',
      'TIMESTAMP_MILLIS': 'INT64'
    };
    
    return typeMapping[type] || 'BYTE_ARRAY';
  }

  /**
   * Process batch of data for Parquet conversion
   * @param {Array} batch - Batch of records
   * @param {string} dataType - Type of data
   * @param {Object} options - Processing options
   * @returns {Array} Processed batch
   */
  async processBatch(batch, dataType, options) {
    try {
      return batch.map(record => {
        const processed = { ...record };
        
        // Handle timestamp conversions
        for (const [key, value] of Object.entries(processed)) {
          if (key.includes('timestamp') || key.includes('At')) {
            if (typeof value === 'string') {
              processed[key] = new Date(value).getTime();
            }
          }
          
          // Handle null/undefined values
          if (value === null || value === undefined) {
            processed[key] = null;
          }
          
          // Ensure strings are properly encoded
          if (typeof value === 'string' && value.length > 0) {
            processed[key] = Buffer.from(value, 'utf8').toString('utf8');
          }
        }
        
        return processed;
      });
      
    } catch (error) {
      throw new Error(`Batch processing failed: ${error.message}`);
    }
  }

  /**
   * Write batch to Parquet builder
   * @param {Object} parquetBuilder - Parquet writer instance
   * @param {Array} batch - Processed batch
   */
  async writeBatchToParquet(parquetBuilder, batch) {
    try {
      // Convert batch to Parquet row format
      for (const record of batch) {
        await parquetBuilder.writeRecord(record);
      }
      
    } catch (error) {
      throw new Error(`Failed to write batch to Parquet: ${error.message}`);
    }
  }

  /**
   * Calculate optimal batch size based on data volume and memory constraints
   * @param {number} totalRecords - Total number of records
   * @param {number} requestedBatchSize - User requested batch size
   * @returns {number} Optimal batch size
   */
  calculateOptimalBatchSize(totalRecords, requestedBatchSize) {
    // Use requested size if provided and valid
    if (requestedBatchSize && requestedBatchSize >= this.MIN_BATCH_SIZE && 
        requestedBatchSize <= this.MAX_BATCH_SIZE) {
      return requestedBatchSize;
    }
    
    // Calculate based on total records and memory constraints
    if (totalRecords < 500) {
      return Math.max(totalRecords, this.MIN_BATCH_SIZE);
    } else if (totalRecords < 5000) {
      return 500;
    } else if (totalRecords < 50000) {
      return 2000;
    } else {
      return this.MAX_BATCH_SIZE;
    }
  }

  /**
   * Generate filename for data file (JSON fallback)
   * @param {string} dataType - Type of audit data
   * @param {Date} extractionTime - When data was extracted
   * @param {Object} options - Additional naming options
   * @returns {string} Generated filename
   */
  generateParquetFileName(dataType, extractionTime, options = {}) {
    const timestamp = extractionTime.toISOString().replace(/[:.]/g, '-');
    const date = extractionTime.toISOString().split('T')[0];
    const hour = String(extractionTime.getHours()).padStart(2, '0');
    
    // Base filename pattern: datatype_YYYY-MM-DD_HH_timestamp.json
    let filename = `${dataType}_${date}_${hour}`;
    
    // Add additional identifiers
    if (options.batchId) {
      filename += `_batch${options.batchId}`;
    }
    
    if (options.suffix) {
      filename += `_${options.suffix}`;
    }
    
    // Add full timestamp and extension (JSON fallback)
    filename += `_${timestamp}.json`;
    
    return filename;
  }

  /**
   * Create metadata file alongside data file
   * @param {string} dataPath - Path to data file
   * @param {string} dataType - Type of data
   * @param {number} recordCount - Number of records
   * @param {Object} options - Processing options used
   * @param {number} processingTime - Time taken to process
   * @returns {Object} Metadata information
   */
  async createMetadataFile(dataPath, dataType, recordCount, options, processingTime) {
    try {
      const metadataPath = dataPath.replace('.json', '_metadata.json');
      
      const stats = await fs.stat(dataPath);
      
      const metadata = {
        // File information
        fileName: path.basename(dataPath),
        filePath: dataPath,
        fileSize: stats.size,
        fileSizeHuman: this.formatFileSize(stats.size),
        
        // Data information
        dataType: dataType,
        recordCount: recordCount,
        
        // Processing information
        processingTimeMs: processingTime,
        processingTimeHuman: this.formatDuration(processingTime),
        compression: options.compression,
        batchSize: options.batchSize,
        
        // Timestamps
        createdAt: stats.birthtime.toISOString(),
        extractedAt: new Date().toISOString(),
        
        // Schema information
        schema: this.parquetUtils.getSchema(dataType),
        
        // Performance metrics
        compressionRatio: recordCount > 0 ? (stats.size / recordCount).toFixed(2) : 0,
        processingRate: processingTime > 0 ? Math.floor(recordCount / (processingTime / 1000)) : 0,
        
        // Format information
        format: 'json-fallback',
        originalFormat: 'parquet',
        note: 'JSON fallback used due to parquet-wasm compatibility'
      };
      
      await fs.writeFile(metadataPath, JSON.stringify(metadata, null, 2));
      
      return metadata;
      
    } catch (error) {
      console.warn(`Failed to create metadata file: ${error.message}`);
      return null;
    }
  }

  /**
   * Format file size in human readable format
   * @param {number} bytes - File size in bytes
   * @returns {string} Formatted size
   */
  formatFileSize(bytes) {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Format duration in human readable format
   * @param {number} ms - Duration in milliseconds
   * @returns {string} Formatted duration
   */
  formatDuration(ms) {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    if (ms < 3600000) return `${(ms / 60000).toFixed(1)}m`;
    return `${(ms / 3600000).toFixed(1)}h`;
  }

  /**
   * Perform memory cleanup for large dataset processing
   */
  async performMemoryCleanup() {
    if (global.gc) {
      global.gc();
    }
    
    // Small delay to allow memory cleanup
    await new Promise(resolve => setTimeout(resolve, 10));
  }

  /**
   * Clean up temporary files on failure
   * @param {string} outputPath - Original output path
   */
  async cleanupTempFiles(outputPath) {
    try {
      const tempPath = outputPath + this.FILE_EXTENSIONS.TEMP;
      
      if (await fs.pathExists(tempPath)) {
        await fs.remove(tempPath);
      }
      
    } catch (error) {
      console.warn(`Failed to cleanup temp files: ${error.message}`);
    }
  }

  /**
   * Estimate memory usage for data processing
   * @param {Array} data - Data to be processed
   * @param {string} dataType - Type of data
   * @returns {Object} Memory usage estimation
   */
  estimateMemoryUsage(data, dataType) {
    if (!Array.isArray(data) || data.length === 0) {
      return { estimatedMB: 0, recommended: true };
    }
    
    // Sample first few records to estimate average size
    const sampleSize = Math.min(10, data.length);
    let totalSize = 0;
    
    for (let i = 0; i < sampleSize; i++) {
      const record = data[i];
      totalSize += JSON.stringify(record).length * 2; // Rough estimate including overhead
    }
    
    const averageRecordSize = totalSize / sampleSize;
    const estimatedTotalMB = (averageRecordSize * data.length) / (1024 * 1024);
    
    // Add processing overhead (typically 3x for Parquet conversion)
    const estimatedProcessingMB = estimatedTotalMB * 3;
    
    return {
      estimatedMB: Math.round(estimatedProcessingMB * 100) / 100,
      averageRecordSize: Math.round(averageRecordSize),
      recommended: estimatedProcessingMB < this.MAX_MEMORY_MB,
      suggestedBatchSize: estimatedProcessingMB > this.MAX_MEMORY_MB ? 
        Math.floor(this.MAX_MEMORY_MB / 3 / averageRecordSize * (1024 * 1024)) : null
    };
  }
}

module.exports = CompressionUtils;
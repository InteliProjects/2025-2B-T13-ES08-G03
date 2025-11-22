/**
 * Statistics Display Script
 * PMO Estação da Luz - Backend Server
 * 
 * Display comprehensive system statistics and metrics
 */

const MonitoringService = require('../Services/MonitoringService');

async function showStats() {
  const args = process.argv.slice(2);
  let days = 7;
  
  // Parse days parameter
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--days' && i + 1 < args.length) {
      days = parseInt(args[i + 1]);
      if (isNaN(days) || days <= 0) {
        console.error('❌ Invalid days parameter');
        process.exit(1);
      }
    }
  }
  
  console.log(`📊 System Statistics (Last ${days} days)`);
  console.log('='.repeat(60));
  
  try {
    // Initialize monitoring service
    const monitoringService = new MonitoringService();
    await monitoringService.initializeMetrics();
    
    // Get statistics
    const stats = monitoringService.getSystemStatistics(days);
    
    // Display time range
    console.log(`📅 Time Range: ${new Date(stats.timeRange.start).toLocaleDateString()} to ${new Date(stats.timeRange.end).toLocaleDateString()}`);
    console.log('');
    
    // Extraction statistics
    console.log('🔄 EXTRACTION STATISTICS:');
    console.log(`   Total Extractions: ${stats.extractions.total}`);
    console.log(`   Successful: ${stats.extractions.successful} (${Math.round(stats.extractions.successRate * 100)}%)`);
    console.log(`   Failed: ${stats.extractions.failed}`);
    console.log(`   Avg Processing Time: ${Math.round(stats.extractions.averageProcessingTime)}ms`);
    console.log(`   Total Records Processed: ${stats.extractions.totalRecords.toLocaleString()}`);
    console.log(`   Avg Records per Extraction: ${Math.round(stats.extractions.averageRecordsPerExtraction).toLocaleString()}`);
    console.log('');
    
    // Upload statistics
    console.log('📤 UPLOAD STATISTICS:');
    console.log(`   Total Uploads: ${stats.uploads.total}`);
    console.log(`   Successful: ${stats.uploads.successful} (${Math.round(stats.uploads.successRate * 100)}%)`);
    console.log(`   Failed: ${stats.uploads.failed}`);
    console.log(`   Total Size: ${formatFileSize(stats.uploads.totalSize)}`);
    console.log(`   Avg File Size: ${formatFileSize(stats.uploads.averageFileSize)}`);
    console.log(`   Avg Upload Time: ${Math.round(stats.uploads.averageUploadTime)}ms`);
    console.log('');
    
    // Bucket distribution
    if (stats.uploads.bucketDistribution && Object.keys(stats.uploads.bucketDistribution).length > 0) {
      console.log('📦 BUCKET DISTRIBUTION:');
      for (const [bucket, count] of Object.entries(stats.uploads.bucketDistribution)) {
        console.log(`   ${bucket}: ${count} files`);
      }
      console.log('');
    }
    
    // Error statistics
    console.log('❌ ERROR STATISTICS:');
    console.log(`   Total Errors: ${stats.errors.total}`);
    console.log(`   Error Rate: ${Math.round(stats.errors.errorRate * 100)}%`);
    
    if (stats.errors.errorTypes && Object.keys(stats.errors.errorTypes).length > 0) {
      console.log('   Error Types:');
      const sortedErrors = Object.entries(stats.errors.errorTypes)
        .sort((a, b) => b[1] - a[1]);
      
      for (const [errorType, count] of sortedErrors) {
        console.log(`     ${errorType}: ${count}`);
      }
      
      if (stats.errors.mostCommonError) {
        console.log(`   Most Common: ${stats.errors.mostCommonError}`);
      }
    } else {
      console.log('   No errors recorded ✅');
    }
    console.log('');
    
    // Performance statistics
    console.log('⚡ PERFORMANCE STATISTICS:');
    console.log(`   Total Operations: ${stats.performance.totalOperations}`);
    
    if (stats.performance.operations && Object.keys(stats.performance.operations).length > 0) {
      console.log('   Operation Performance:');
      for (const [operation, perf] of Object.entries(stats.performance.operations)) {
        console.log(`     ${operation}:`);
        console.log(`       Count: ${perf.count}`);
        console.log(`       Avg: ${Math.round(perf.average)}ms`);
        console.log(`       Min: ${Math.round(perf.min)}ms`);
        console.log(`       Max: ${Math.round(perf.max)}ms`);
        console.log(`       Median: ${Math.round(perf.median)}ms`);
      }
      
      if (stats.performance.slowestOperation) {
        console.log(`   Slowest Operation: ${stats.performance.slowestOperation.operation} (${stats.performance.slowestOperation.duration}ms)`);
      }
    } else {
      console.log('   No performance data recorded');
    }
    console.log('');
    
    // Health status
    console.log('💓 CURRENT HEALTH:');
    console.log(`   Status: ${stats.health.status === 'healthy' ? '✅ Healthy' : '⚠️  Degraded'}`);
    console.log(`   Error Rate: ${Math.round(stats.health.errorRate * 100)}%`);
    console.log(`   Last Extraction: ${stats.health.lastExtraction ? new Date(stats.health.lastExtraction).toLocaleString() : 'None'}`);
    console.log(`   System Uptime: ${formatUptime(stats.health.uptime)}`);
    
    console.log('\n' + '='.repeat(60));
    console.log('📈 Statistics generated successfully');
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Failed to generate statistics:');
    console.error(error.message);
    process.exit(1);
  }
}

/**
 * Format file size in human readable format
 * @param {number} bytes - Size in bytes
 * @returns {string} Formatted size
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 B';
  
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format uptime in human readable format
 * @param {number} seconds - Uptime in seconds
 * @returns {string} Formatted uptime
 */
function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  
  if (days > 0) {
    return `${days}d ${hours}h ${minutes}m`;
  } else if (hours > 0) {
    return `${hours}h ${minutes}m`;
  } else {
    return `${minutes}m`;
  }
}

// Run if called directly
if (require.main === module) {
  showStats();
}

module.exports = { showStats };
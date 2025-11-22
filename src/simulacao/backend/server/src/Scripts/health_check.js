/**
 * Health Check Script
 * PMO Estação da Luz - Backend Server
 * 
 * Comprehensive health check for all datalake services
 */

const CronJobService = require('../Services/CronJobService');
const MonitoringService = require('../Services/MonitoringService');

async function performHealthCheck() {
  console.log('💓 System Health Check');
  console.log('='.repeat(50));
  
  try {
    // Initialize services
    const cronJobService = new CronJobService();
    const monitoringService = new MonitoringService();
    
    console.log('🔧 Initializing health check...');
    await monitoringService.initializeMetrics();
    
    // Check cronjob service
    console.log('\n📅 Checking CronJob Service:');
    const cronStatus = cronJobService.getStatus();
    console.log(`   Running: ${cronStatus.isRunning ? '✅' : '❌'}`);
    console.log(`   Jobs: ${cronStatus.jobCount}`);
    
    for (const [jobName, status] of Object.entries(cronStatus.jobs)) {
      console.log(`   - ${jobName}: ${status.running ? '✅' : '❌'}`);
    }
    
    // Run health check
    console.log('\n🔍 Running comprehensive health check:');
    const health = await cronJobService.executeHealthCheck();
    
    console.log(`   Overall Health: ${health.healthy ? '✅' : '❌'}`);
    console.log(`   Timestamp: ${health.timestamp}`);
    
    if (health.details) {
      console.log('\n📊 Service Details:');
      
      // Redis health
      if (health.details.redis) {
        console.log(`   Redis: ${health.details.redis.healthy ? '✅' : '❌'} (${health.details.redis.status})`);
      }
      
      // MinIO health
      if (health.details.minio) {
        console.log(`   MinIO: ${health.details.minio.healthy ? '✅' : '❌'} (${health.details.minio.bucketsAvailable}/${health.details.minio.totalBuckets} buckets)`);
      }
      
      // Disk health
      if (health.details.disk) {
        console.log(`   Disk: ${health.details.disk.healthy ? '✅' : '❌'} (${health.details.disk.tempDir})`);
      }
    }
    
    // Get monitoring stats
    console.log('\n📈 Monitoring Statistics:');
    const monitoringStatus = monitoringService.getServiceStatus();
    console.log(`   Active: ${monitoringStatus.active ? '✅' : '❌'}`);
    console.log(`   Metrics Count:`);
    console.log(`     - Extractions: ${monitoringStatus.metricsCount.extractions}`);
    console.log(`     - Uploads: ${monitoringStatus.metricsCount.uploads}`);
    console.log(`     - Errors: ${monitoringStatus.metricsCount.errors}`);
    console.log(`     - Performance: ${monitoringStatus.metricsCount.performance}`);
    
    // Get system statistics
    console.log('\n📊 Recent Activity (Last 24h):');
    const stats = monitoringService.getSystemStatistics(1);
    console.log(`   Extractions: ${stats.extractions.total} (${Math.round(stats.extractions.successRate * 100)}% success)`);
    console.log(`   Uploads: ${stats.uploads.total} (${Math.round(stats.uploads.successRate * 100)}% success)`);
    console.log(`   Errors: ${stats.errors.total}`);
    console.log(`   Avg Processing Time: ${Math.round(stats.extractions.averageProcessingTime)}ms`);
    
    console.log('\n' + '='.repeat(50));
    
    if (health.healthy) {
      console.log('✅ All systems healthy');
      process.exit(0);
    } else {
      console.log('⚠️  Some issues detected');
      process.exit(1);
    }
    
  } catch (error) {
    console.error('\n❌ Health check failed:');
    console.error(error.message);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  performHealthCheck();
}

module.exports = { performHealthCheck };
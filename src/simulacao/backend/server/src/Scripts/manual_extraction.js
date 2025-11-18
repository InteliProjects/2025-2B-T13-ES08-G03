/**
 * Manual Extraction Script
 * PMO Estação da Luz - Backend Server
 * 
 * Script for running manual data extraction for testing and debugging
 */

const CronJobService = require('../Services/CronJobService');
const MonitoringService = require('../Services/MonitoringService');

async function runManualExtraction() {
  console.log('🔧 Manual Data Extraction');
  console.log('='.repeat(50));
  
  const startTime = Date.now();
  
  try {
    // Initialize services
    const cronJobService = new CronJobService();
    const monitoringService = new MonitoringService();
    
    console.log('📋 Initializing services...');
    await monitoringService.initializeMetrics();
    
    // Run extraction
    console.log('🚀 Starting manual extraction...');
    const result = await cronJobService.executeDailyExtraction();
    
    // Record metrics
    if (result.processId) {
      monitoringService.recordExtraction(result.processId, result);
    }
    
    const processingTime = Date.now() - startTime;
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ Manual extraction completed successfully');
    console.log(`⏱️ Total time: ${processingTime}ms`);
    console.log(`📊 Results: ${JSON.stringify(result, null, 2)}`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Manual extraction failed:');
    console.error(error.message);
    console.error('\n📋 Stack trace:');
    console.error(error.stack);
    
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  runManualExtraction();
}

module.exports = { runManualExtraction };
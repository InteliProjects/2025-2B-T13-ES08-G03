#!/bin/bash

# Maintenance Scripts for Audit Data Lake
# PMO Estação da Luz - Backend Server
#
# Collection of administrative scripts for datalake management

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$(dirname "$SCRIPT_DIR")"
SERVER_CONTAINER="backend-server"

echo "🛠️  PMO Audit Datalake - Maintenance Scripts"
echo "=============================================="
echo ""

# Function to check if container is running
check_container() {
    if ! docker ps --format "table {{.Names}}" | grep -q "^$SERVER_CONTAINER$"; then
        echo "❌ Container $SERVER_CONTAINER is not running"
        echo "💡 Start it with: docker-compose up -d"
        exit 1
    fi
}

# Function to run command in container
run_in_container() {
    echo "🔄 Running in container: $1"
    docker exec $SERVER_CONTAINER $1
}

# Function to show usage
show_usage() {
    echo "Available commands:"
    echo ""
    echo "📊 Data Operations:"
    echo "  extract     - Run manual data extraction"
    echo "  backup      - Create backup of current data"
    echo "  cleanup     - Clean old temporary files"
    echo "  restore     - Restore data from backup"
    echo ""
    echo "📈 Monitoring:"
    echo "  stats       - Show system statistics"
    echo "  health      - Check system health"
    echo "  logs        - Show recent logs"
    echo ""
    echo "🔧 Administration:"
    echo "  restart     - Restart audit services"
    echo "  reset       - Reset all audit data (dangerous!)"
    echo "  test        - Run integration tests"
    echo ""
    echo "Usage: $0 <command> [options]"
    echo "Example: $0 extract"
    echo "Example: $0 stats --days 30"
}

# Manual data extraction
cmd_extract() {
    echo "🔄 Starting manual data extraction..."
    check_container
    
    run_in_container "node /app/src/Tests/manual_extraction.js"
    
    if [ $? -eq 0 ]; then
        echo "✅ Manual extraction completed successfully"
    else
        echo "❌ Manual extraction failed"
        exit 1
    fi
}

# Create data backup
cmd_backup() {
    echo "💾 Creating backup of audit data..."
    check_container
    
    BACKUP_DATE=$(date +"%Y%m%d_%H%M%S")
    BACKUP_DIR="/tmp/datalake_backup_$BACKUP_DATE"
    
    run_in_container "node /app/src/Scripts/create_backup.js --output $BACKUP_DIR"
    
    if [ $? -eq 0 ]; then
        echo "✅ Backup created at: $BACKUP_DIR"
    else
        echo "❌ Backup creation failed"
        exit 1
    fi
}

# Cleanup old files
cmd_cleanup() {
    echo "🧹 Cleaning up old temporary files..."
    check_container
    
    run_in_container "node /app/src/Scripts/cleanup_files.js"
    
    if [ $? -eq 0 ]; then
        echo "✅ Cleanup completed successfully"
    else
        echo "❌ Cleanup failed"
        exit 1
    fi
}

# Show system statistics
cmd_stats() {
    DAYS=${2:-7}
    echo "📊 Showing system statistics (last $DAYS days)..."
    check_container
    
    run_in_container "node /app/src/Scripts/show_stats.js --days $DAYS"
}

# Health check
cmd_health() {
    echo "💓 Checking system health..."
    check_container
    
    run_in_container "node /app/src/Scripts/health_check.js"
}

# Show recent logs
cmd_logs() {
    echo "📝 Showing recent logs..."
    check_container
    
    docker logs --tail=100 $SERVER_CONTAINER
}

# Restart services
cmd_restart() {
    echo "🔄 Restarting audit services..."
    check_container
    
    run_in_container "node /app/src/Scripts/restart_services.js"
    
    if [ $? -eq 0 ]; then
        echo "✅ Services restarted successfully"
    else
        echo "❌ Service restart failed"
        exit 1
    fi
}

# Reset all data (dangerous)
cmd_reset() {
    echo "⚠️  WARNING: This will delete ALL audit data!"
    echo "This action cannot be undone."
    echo ""
    read -p "Type 'CONFIRM' to proceed: " confirmation
    
    if [ "$confirmation" = "CONFIRM" ]; then
        echo "🗑️  Resetting all audit data..."
        check_container
        
        run_in_container "node /app/src/Scripts/reset_data.js --force"
        
        if [ $? -eq 0 ]; then
            echo "✅ Data reset completed"
        else
            echo "❌ Data reset failed"
            exit 1
        fi
    else
        echo "❌ Reset cancelled"
    fi
}

# Run tests
cmd_test() {
    echo "🧪 Running integration tests..."
    check_container
    
    run_in_container "npm test"
    
    if [ $? -eq 0 ]; then
        echo "✅ All tests passed"
    else
        echo "❌ Some tests failed"
        exit 1
    fi
}

# Restore from backup
cmd_restore() {
    BACKUP_PATH=$2
    
    if [ -z "$BACKUP_PATH" ]; then
        echo "❌ Please provide backup path"
        echo "Usage: $0 restore <backup_path>"
        exit 1
    fi
    
    echo "📥 Restoring data from backup: $BACKUP_PATH"
    check_container
    
    run_in_container "node /app/src/Scripts/restore_backup.js --input $BACKUP_PATH"
    
    if [ $? -eq 0 ]; then
        echo "✅ Data restored successfully"
    else
        echo "❌ Data restore failed"
        exit 1
    fi
}

# Main command dispatcher
case "${1:-help}" in
    extract)
        cmd_extract
        ;;
    backup)
        cmd_backup
        ;;
    cleanup)
        cmd_cleanup
        ;;
    restore)
        cmd_restore $@
        ;;
    stats)
        cmd_stats $@
        ;;
    health)
        cmd_health
        ;;
    logs)
        cmd_logs
        ;;
    restart)
        cmd_restart
        ;;
    reset)
        cmd_reset
        ;;
    test)
        cmd_test
        ;;
    help|--help|-h)
        show_usage
        ;;
    *)
        echo "❌ Unknown command: $1"
        echo ""
        show_usage
        exit 1
        ;;
esac

echo ""
echo "✅ Maintenance operation completed"
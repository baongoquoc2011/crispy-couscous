
module.exports.config = {
    name: "monitor",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "Admin",
    description: "Giám sát hệ thống bot",
    commandCategory: "System",
    usages: "status/restart/optimize",
    cooldowns: 10,
};

const fs = require('fs-extra');
const path = require('path');
const os = require('os');

module.exports.run = async function({ api, event, args }) {
    const { threadID, messageID } = event;
    
    if (!args[0]) {
        return api.sendMessage("🖥️ Hệ thống Monitor\n\n📌 Lệnh:\n• monitor status - Xem trạng thái hệ thống\n• monitor restart - Khởi động lại bot\n• monitor optimize - Tối ưu hóa hệ thống", threadID, messageID);
    }
    
    switch (args[0].toLowerCase()) {
        case 'status':
            const systemInfo = await getSystemInfo();
            api.sendMessage(systemInfo, threadID, messageID);
            break;
            
        case 'restart':
            api.sendMessage("🔄 Đang khởi động lại bot...", threadID, messageID);
            setTimeout(() => {
                process.exit(1);
            }, 3000);
            break;
            
        case 'optimize':
            const optimizeResult = await optimizeSystem();
            api.sendMessage(optimizeResult, threadID, messageID);
            break;
            
        default:
            api.sendMessage("❌ Lệnh không hợp lệ!", threadID, messageID);
    }
};

async function getSystemInfo() {
    const uptime = process.uptime();
    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    
    // Thống kê file cache
    const cacheDir = path.join(__dirname, 'cache');
    let cacheSize = 0;
    let fileCount = 0;
    
    if (fs.existsSync(cacheDir)) {
        const files = fs.readdirSync(cacheDir, { recursive: true });
        fileCount = files.length;
        files.forEach(file => {
            const filePath = path.join(cacheDir, file);
            if (fs.statSync(filePath).isFile()) {
                cacheSize += fs.statSync(filePath).size;
            }
        });
    }
    
    return `🖥️ THÔNG TIN HỆ THỐNG\n\n⏱️ Uptime: ${Math.floor(uptime / 3600)}h ${Math.floor((uptime % 3600) / 60)}m\n\n💾 Memory:\n• Used: ${(memUsage.heapUsed / 1024 / 1024).toFixed(2)} MB\n• Total: ${(memUsage.heapTotal / 1024 / 1024).toFixed(2)} MB\n• RSS: ${(memUsage.rss / 1024 / 1024).toFixed(2)} MB\n\n📁 Cache:\n• Kích thước: ${(cacheSize / 1024 / 1024).toFixed(2)} MB\n• Số file: ${fileCount}\n\n🖥️ System:\n• Platform: ${os.platform()}\n• CPU: ${os.cpus().length} cores\n• Load: ${os.loadavg().map(x => x.toFixed(2)).join(', ')}\n• Free RAM: ${(os.freemem() / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

async function optimizeSystem() {
    let optimized = [];
    
    try {
        // 1. Dọn dẹp memory
        if (global.gc) {
            global.gc();
            optimized.push("✅ Dọn dẹp memory");
        }
        
        // 2. Xóa file cache cũ (> 7 ngày)
        const cacheDir = path.join(__dirname, 'cache');
        let deletedFiles = 0;
        
        if (fs.existsSync(cacheDir)) {
            const files = fs.readdirSync(cacheDir);
            const now = Date.now();
            
            for (const file of files) {
                const filePath = path.join(cacheDir, file);
                const stats = fs.statSync(filePath);
                
                if (now - stats.mtime.getTime() > 7 * 24 * 60 * 60 * 1000) {
                    fs.unlinkSync(filePath);
                    deletedFiles++;
                }
            }
        }
        
        if (deletedFiles > 0) {
            optimized.push(`✅ Xóa ${deletedFiles} file cache cũ`);
        }
        
        // 3. Dọn dẹp log cũ
        const logFiles = ['error.log', 'access.log', 'debug.log'];
        for (const logFile of logFiles) {
            if (fs.existsSync(logFile)) {
                const stats = fs.statSync(logFile);
                if (stats.size > 10 * 1024 * 1024) { // > 10MB
                    fs.writeFileSync(logFile, '');
                    optimized.push(`✅ Dọn dẹp ${logFile}`);
                }
            }
        }
        
        if (optimized.length === 0) {
            return "ℹ️ Hệ thống đã được tối ưu, không cần thay đổi gì!";
        }
        
        return `🔧 TỐI ƯU HỆ THỐNG\n\n${optimized.join('\n')}\n\n✅ Hoàn thành!`;
        
    } catch (error) {
        return `❌ Lỗi khi tối ưu: ${error.message}`;
    }
}

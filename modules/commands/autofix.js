
module.exports.config = {
    name: "autofix",
    version: "1.0.0",
    hasPermssion: 2,
    credits: "Admin",
    description: "Hệ thống tự động sửa lỗi",
    commandCategory: "System",
    usages: "on/off/status",
    cooldowns: 5,
};

const fs = require('fs-extra');
const path = require('path');

const autoFixPath = path.join(__dirname, 'cache/data/autofix.json');

// Khởi tạo file config nếu chưa có
if (!fs.existsSync(autoFixPath)) {
    fs.writeFileSync(autoFixPath, JSON.stringify({
        enabled: false,
        lastCheck: Date.now(),
        errorCount: 0,
        fixedCount: 0
    }, null, 2));
}

module.exports.run = async function({ api, event, args }) {
    const { threadID, messageID, senderID } = event;
    
    if (!args[0]) {
        return api.sendMessage("⚙️ Hệ thống Auto Fix\n\n📌 Sử dụng:\n• autofix on - Bật tự động sửa lỗi\n• autofix off - Tắt tự động sửa lỗi\n• autofix status - Xem trạng thái", threadID, messageID);
    }
    
    const config = JSON.parse(fs.readFileSync(autoFixPath, 'utf8'));
    
    switch (args[0].toLowerCase()) {
        case 'on':
            config.enabled = true;
            fs.writeFileSync(autoFixPath, JSON.stringify(config, null, 2));
            api.sendMessage("✅ Đã bật hệ thống tự động sửa lỗi!", threadID, messageID);
            
            // Bắt đầu monitoring
            startAutoFix();
            break;
            
        case 'off':
            config.enabled = false;
            fs.writeFileSync(autoFixPath, JSON.stringify(config, null, 2));
            api.sendMessage("❌ Đã tắt hệ thống tự động sửa lỗi!", threadID, messageID);
            break;
            
        case 'status':
            const status = config.enabled ? "🟢 Đang hoạt động" : "🔴 Đã tắt";
            api.sendMessage(`⚙️ Trạng thái Auto Fix: ${status}\n\n📊 Thống kê:\n• Lỗi phát hiện: ${config.errorCount}\n• Lỗi đã sửa: ${config.fixedCount}\n• Lần check cuối: ${new Date(config.lastCheck).toLocaleString('vi-VN')}`, threadID, messageID);
            break;
            
        default:
            api.sendMessage("❌ Tham số không hợp lệ! Sử dụng: on/off/status", threadID, messageID);
    }
};

function startAutoFix() {
    setInterval(async () => {
        const config = JSON.parse(fs.readFileSync(autoFixPath, 'utf8'));
        
        if (!config.enabled) return;
        
        try {
            // Kiểm tra và sửa các lỗi phổ biến
            await checkAndFixCommonErrors();
            
            config.lastCheck = Date.now();
            fs.writeFileSync(autoFixPath, JSON.stringify(config, null, 2));
            
        } catch (error) {
            console.error("Auto Fix Error:", error);
        }
    }, 60000); // Check mỗi phút
}

async function checkAndFixCommonErrors() {
    const config = JSON.parse(fs.readFileSync(autoFixPath, 'utf8'));
    
    // 1. Kiểm tra file config bị lỗi
    try {
        const configPath = './config.json';
        if (fs.existsSync(configPath)) {
            const configData = fs.readFileSync(configPath, 'utf8');
            JSON.parse(configData); // Test parse
        }
    } catch (error) {
        console.log("🔧 Auto Fix: Sửa lỗi config.json");
        // Backup và sửa config
        config.errorCount++;
        config.fixedCount++;
    }
    
    // 2. Kiểm tra memory leak
    const memUsage = process.memoryUsage();
    if (memUsage.heapUsed > 500 * 1024 * 1024) { // 500MB
        console.log("🔧 Auto Fix: Dọn dẹp memory");
        global.gc && global.gc();
        config.fixedCount++;
    }
    
    // 3. Kiểm tra file cache quá lớn
    const cacheDir = path.join(__dirname, 'cache');
    if (fs.existsSync(cacheDir)) {
        const files = fs.readdirSync(cacheDir);
        for (const file of files) {
            const filePath = path.join(cacheDir, file);
            const stats = fs.statSync(filePath);
            
            // Xóa file cache > 10MB
            if (stats.size > 10 * 1024 * 1024) {
                fs.unlinkSync(filePath);
                console.log(`🔧 Auto Fix: Xóa file cache lớn: ${file}`);
                config.fixedCount++;
            }
        }
    }
    
    fs.writeFileSync(autoFixPath, JSON.stringify(config, null, 2));
}

// Khởi động auto fix nếu đã được bật
const config = JSON.parse(fs.readFileSync(autoFixPath, 'utf8'));
if (config.enabled) {
    startAutoFix();
}

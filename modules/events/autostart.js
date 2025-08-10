
module.exports.config = {
    name: "autostart",
    eventType: ["log:subscribe"],
    version: "1.0.0",
    credits: "Admin",
    description: "Tự động khởi động các hệ thống"
};

const fs = require('fs-extra');
const path = require('path');

module.exports.run = async function({ api, event }) {
    // Chỉ chạy một lần khi bot khởi động
    if (global.autoSystemStarted) return;
    
    setTimeout(() => {
        console.log("🚀 Khởi động các hệ thống tự động...");
        
        try {
            // Khởi động auto clean
            const autoCleanPath = path.join(__dirname, '../commands/cache/data/autoclean.json');
            if (fs.existsSync(autoCleanPath)) {
                const config = JSON.parse(fs.readFileSync(autoCleanPath, 'utf8'));
                if (config.enabled) {
                    console.log("🗑️ Auto Clean: Đã khởi động");
                }
            }
            
            // Khởi động auto fix
            const autoFixPath = path.join(__dirname, '../commands/cache/data/autofix.json');
            if (fs.existsSync(autoFixPath)) {
                const config = JSON.parse(fs.readFileSync(autoFixPath, 'utf8'));
                if (config.enabled) {
                    console.log("🔧 Auto Fix: Đã khởi động");
                }
            }
            
            global.autoSystemStarted = true;
            console.log("✅ Tất cả hệ thống tự động đã sẵn sàng!");
            
        } catch (error) {
            console.error("❌ Lỗi khởi động hệ thống:", error);
        }
    }, 10000); // Delay 10 giây sau khi bot khởi động
};

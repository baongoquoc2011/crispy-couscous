
module.exports.config = {
    name: "dinhgiabot",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Premium Bot 5⭐",
    description: "Định giá bot dựa trên tính năng và cấu hình",
    commandCategory: "Tiện ích",
    usages: "dinhgiabot",
    cooldowns: 10,
    dependencies: {
        "fs-extra": "",
        "path": ""
    }
};

module.exports.run = async function({ api, event }) {
    const { threadID, messageID } = event;
    const fs = require("fs-extra");
    const path = require("path");
    
    try {
        // Đọc config để phân tích tính năng
        const config = global.config;
        const premiumFeatures = config.PREMIUM_FEATURES;
        
        // Đếm số lượng commands và events
        const commandsPath = path.join(__dirname, '../commands');
        const eventsPath = path.join(__dirname, '../events');
        
        const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));
        const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith('.js'));
        
        // Phân tích các tính năng cao cấp
        let basePrice = 500000; // Giá cơ bản 500k VNĐ
        let premiumValue = 0;
        
        // Tính năng đa nền tảng
        if (premiumFeatures?.multiPlatform) {
            premiumValue += 2000000; // +2M
        }
        
        // AI nâng cao
        if (premiumFeatures?.advancedAI) {
            premiumValue += 1500000; // +1.5M
        }
        
        // Custom commands
        if (premiumFeatures?.customCommands) {
            premiumValue += 800000; // +800k
        }
        
        // Analytics & Auto Moderation
        if (premiumFeatures?.analytics) {
            premiumValue += 600000; // +600k
        }
        
        if (premiumFeatures?.autoModeration) {
            premiumValue += 700000; // +700k
        }
        
        // Tính thêm giá trị dựa trên số lượng commands
        const commandValue = commandFiles.length * 50000; // 50k/command
        const eventValue = eventFiles.length * 30000; // 30k/event
        
        // Tính năng đặc biệt
        let specialFeatures = [];
        let specialValue = 0;
        
        // Check các tính năng đặc biệt
        if (commandFiles.includes('gemini.js')) {
            specialFeatures.push('🤖 Gemini AI Integration');
            specialValue += 800000;
        }
        
        if (commandFiles.includes('accbot.js')) {
            specialFeatures.push('👤 Quản lý tài khoản bot');
            specialValue += 500000;
        }
        
        if (commandFiles.includes('premium.js')) {
            specialFeatures.push('⭐ Premium Control Panel');
            specialValue += 1000000;
        }
        
        if (commandFiles.includes('loto.js')) {
            specialFeatures.push('🎲 Game Lô Tô');
            specialValue += 300000;
        }
        
        if (commandFiles.includes('masoi.js')) {
            specialFeatures.push('🐺 Game Ma Sói');
            specialValue += 400000;
        }
        
        // Tính tổng giá trị
        const totalValue = basePrice + premiumValue + commandValue + eventValue + specialValue;
        
        // Tạo báo cáo định giá
        const report = `💎 **ĐỊNH GIÁ BOT PREMIUM 5⭐**
━━━━━━━━━━━━━━━━━━━━━━━

📊 **Thống kê hệ thống:**
├─ 🔧 Commands: ${commandFiles.length}
├─ ⚡ Events: ${eventFiles.length}
├─ 📱 Version: ${config.version}
└─ 🌐 Multi-Platform: ${premiumFeatures?.multiPlatform ? '✅' : '❌'}

💰 **Chi tiết định giá:**
├─ 🏠 Giá cơ bản: ${basePrice.toLocaleString('vi-VN')} VNĐ
├─ ⭐ Premium Features: ${premiumValue.toLocaleString('vi-VN')} VNĐ
├─ 🔧 Commands (${commandFiles.length}): ${commandValue.toLocaleString('vi-VN')} VNĐ
├─ ⚡ Events (${eventFiles.length}): ${eventValue.toLocaleString('vi-VN')} VNĐ
└─ 🎯 Tính năng đặc biệt: ${specialValue.toLocaleString('vi-VN')} VNĐ

🎖️ **Tính năng đặc biệt:**
${specialFeatures.map(feature => `├─ ${feature}`).join('\n')}
${specialFeatures.length === 0 ? '└─ Không có tính năng đặc biệt' : ''}

💎 **TỔNG GIÁ TRỊ: ${totalValue.toLocaleString('vi-VN')} VNĐ**
💵 **Giá USD: ~$${Math.round(totalValue / 24000)} USD**

🏆 **Mức độ:** ${totalValue > 5000000 ? 'PREMIUM VIP' : totalValue > 3000000 ? 'PREMIUM HIGH' : totalValue > 2000000 ? 'PREMIUM MID' : 'PREMIUM BASIC'}

📈 **Đánh giá:** ${getTechRating(totalValue)}

━━━━━━━━━━━━━━━━━━━━━━━
⭐ **Premium Bot 5⭐** - Chất lượng đảm bảo
📞 **Liên hệ:** ${config.FACEBOOK_ADMIN}`;

        return api.sendMessage(report, threadID, messageID);
        
    } catch (error) {
        console.error('Error in dinhgiabot:', error);
        return api.sendMessage("❌ Đã xảy ra lỗi khi định giá bot!", threadID, messageID);
    }
};

function getTechRating(value) {
    if (value > 8000000) return "🌟🌟🌟🌟🌟 Xuất sắc - Bot cấp enterprise";
    if (value > 6000000) return "🌟🌟🌟🌟 Rất tốt - Bot chuyên nghiệp";
    if (value > 4000000) return "🌟🌟🌟 Tốt - Bot cao cấp";
    if (value > 2000000) return "🌟🌟 Khá - Bot trung cấp";
    return "🌟 Cơ bản - Bot entry level";
}

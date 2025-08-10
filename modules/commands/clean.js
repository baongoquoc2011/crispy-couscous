module.exports.config = {
	name: "clean",
	version: "0.0.3",
	hasPermssion: 3,
	credits: "BraSL",
	description: "clean cache bot với auto cleanup",
	commandCategory: "Admin",
	usages: "Y/N/auto/status",
    cooldowns: 5,
};
const fs = require('fs')
const path = require('path')

// Auto cleanup config
const autoCleanPath = path.join(__dirname, 'cache/data/autoclean.json');
if (!fs.existsSync(path.join(__dirname, 'cache/data'))) {
    fs.mkdirSync(path.join(__dirname, 'cache/data'), { recursive: true });
}
if (!fs.existsSync(autoCleanPath)) {
    fs.writeFileSync(autoCleanPath, JSON.stringify({
        enabled: false,
        interval: 3600000, // 1 giờ
        maxSize: 100 * 1024 * 1024, // 100MB
        lastClean: Date.now()
    }, null, 2));
}

module.exports.run = async function({ api, event, args, utils }) {
    const { threadID, messageID } = event;

    if (args[0] === 'auto') {
        const config = JSON.parse(fs.readFileSync(autoCleanPath, 'utf8'));
        config.enabled = !config.enabled;
        fs.writeFileSync(autoCleanPath, JSON.stringify(config, null, 2));

        if (config.enabled) {
            startAutoClean();
            api.sendMessage('✅ Đã bật tự động dọn dẹp cache!', threadID, messageID);
        } else {
            api.sendMessage('❌ Đã tắt tự động dọn dẹp cache!', threadID, messageID);
        }
        return;
    }

    if (args[0] === 'status') {
        const config = JSON.parse(fs.readFileSync(autoCleanPath, 'utf8'));
        const cacheSize = getCacheSize();
        const status = config.enabled ? "🟢 Đang hoạt động" : "🔴 Đã tắt";

        api.sendMessage(`🗑️ Trạng thái Auto Clean: ${status}\n\n📊 Thông tin:\n• Kích thước cache hiện tại: ${(cacheSize / 1024 / 1024).toFixed(2)} MB\n• Giới hạn: ${(config.maxSize / 1024 / 1024).toFixed(0)} MB\n• Dọn dẹp cuối: ${new Date(config.lastClean).toLocaleString('vi-VN')}`, threadID, messageID);
        return;
    }

   api.sendMessage('🗑️ Bạn muốn clean theo AI hay tự chọn Y/N\n\n📌 Lệnh khác:\n• clean auto - Bật/tắt tự động dọn\n• clean status - Xem trạng thái',event.threadID, (e, info) => {
          global.client.handleReply.push({
                name: this.config.name,
                author: event.senderID,
                messageID: info.messageID
              })
      })
}

function getCacheSize() {
    const cacheDir = path.join(__dirname, 'cache');
    let totalSize = 0;

    if (fs.existsSync(cacheDir)) {
        const files = fs.readdirSync(cacheDir, { withFileTypes: true });
        files.forEach(dirent => {
            const filePath = path.join(cacheDir, dirent.name);
            if (dirent.isFile()) {
                totalSize += fs.statSync(filePath).size;
            } else if (dirent.isDirectory()) {
                totalSize += getDirectorySize(filePath);
            }
        });
    }

    return totalSize;
}

function getDirectorySize(dirPath) {
    let size = 0;
    if (fs.existsSync(dirPath)) {
        const files = fs.readdirSync(dirPath, { withFileTypes: true });
        files.forEach(dirent => {
            const filePath = path.join(dirPath, dirent.name);
            if (dirent.isFile()) {
                size += fs.statSync(filePath).size;
            } else if (dirent.isDirectory()) {
                size += getDirectorySize(filePath);
            }
        });
    }
    return size;
}

let autoCleanInterval;

function startAutoClean() {
    if (autoCleanInterval) clearInterval(autoCleanInterval);

    autoCleanInterval = setInterval(() => {
        const config = JSON.parse(fs.readFileSync(autoCleanPath, 'utf8'));

        if (!config.enabled) return;

        const cacheSize = getCacheSize();

        if (cacheSize > config.maxSize) {
            console.log('🗑️ Auto Clean: Bắt đầu dọn dẹp cache tự động...');

            const types = ["png", "jpg", "mp4", "jpeg", "gif", "m4a", "txt", "mp3", "wav"];
            let cleanedCount = 0;

            for (const type of types) {
                const files = fs.readdirSync(path.join(__dirname, 'cache'))
                    .filter(file => file.endsWith(`.${type}`));

                // Xóa file cũ nhất
                files.sort((a, b) => {
                    const statsA = fs.statSync(path.join(__dirname, 'cache', a));
                    const statsB = fs.statSync(path.join(__dirname, 'cache', b));
                    return statsA.mtime - statsB.mtime;
                });

                for (const file of files.slice(0, Math.ceil(files.length / 2))) {
                    try {
                        fs.unlinkSync(path.join(__dirname, 'cache', file));
                        cleanedCount++;
                    } catch (error) {
                        console.error('Auto Clean Error:', error);
                    }
                }
            }

            config.lastClean = Date.now();
            fs.writeFileSync(autoCleanPath, JSON.stringify(config, null, 2));

            console.log(`🗑️ Auto Clean: Đã dọn dẹp ${cleanedCount} file`);
        }
    }, 300000); // Check mỗi 5 phút
}

// Khởi động auto clean nếu đã được bật
const initialConfig = JSON.parse(fs.readFileSync(autoCleanPath, 'utf8'));
if (initialConfig.enabled) {
    startAutoClean();
}

module.exports.handleReply = async function({api, event, args, handleReply }) {
    const { threadID, messageID } = event;

    if (handleReply.author !== event.senderID) {
        api.sendMessage("Bạn không phải người đã thực hiện lệnh này.", threadID, messageID);
        return;
    }

    if (handleReply.type === 'n') {
        var a = [],
            success = [],
            txt = event.body.split(' ');
        for (const type of txt) {
            a.push(type);
            const fileb = fs
                .readdirSync(__dirname + `/cache`)
                .filter((file) => file.endsWith(`.` + type));
            for (const filec of fileb) {
                try {
                    fs.unlinkSync(__dirname + `/cache/` + filec);
                    success.push(filec);
                } catch (error) {
                    console.error(`⚠️ Error Clear Storage: ${filec}`, error);
                    api.sendMessage(`⚠️ Lỗi khi xóa file: ${filec}`, threadID);
                }
            }
        }
        if (success.length === 0) {
            return api.sendMessage(`❎ Không có file nào thuộc định dạng bạn yêu cầu để dọn dẹp.`, threadID);
        }
        api.sendMessage(`✅ Đã dọn dẹp thành công ${success.length} file thuộc định dạng: ${txt.join(', ')}`, threadID);
    } else {
        switch (event.body.toLowerCase()) {
            case 'y':
            case 'yes': {
                const a = [],
                    success = [],
                    txt = ["png", "jpg", "mp4", "jpeg", "gif", "m4a", "txt", "mp3", "wav"];
                for (const type of txt) {
                    a.push(type);
                    const fileb = fs
                        .readdirSync(__dirname + `/cache`)
                        .filter((file) => file.endsWith(`.` + type));
                    for (const filec of fileb) {
                        try {
                            fs.unlinkSync(__dirname + `/cache/` + filec);
                            success.push(filec);
                        } catch (error) {
                            console.error(`⚠️ Error Clear Storage: ${filec}`, error);
                            api.sendMessage(`⚠️ Lỗi khi xóa file: ${filec}`, threadID);
                        }
                    }
                }
                if (success.length === 0) {
                    return api.sendMessage(`❎ Bạn đã dọn cache rồi.`, threadID);
                }
                api.sendMessage(`✅ Đã dọn dẹp thành công ${success.length} file.`, threadID);
            }
            break;
            case 'n':
            case 'no': {
                api.sendMessage('📌 Vui lòng reply những dạng file cần xóa\nVí dụ: mp3 mp4 png', threadID, (e, info) => {
                    global.client.handleReply.push({
                        type: 'n',
                        name: this.config.name,
                        author: event.senderID,
                        messageID: info.messageID
                    })
                })
            }
            break;
            default:
                api.sendMessage('Vui lòng chọn Y hoặc N.', threadID, messageID);
        }
    }
}
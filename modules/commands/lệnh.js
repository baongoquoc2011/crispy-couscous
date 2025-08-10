
module.exports.config = {
    name: 'lệnh',
    version: '1.0.0',
    hasPermssion: 0,
    credits: 'Lương Trường Khôi',
    description: 'Hiển thị danh sách đầy đủ tất cả lệnh có trong bot',
    commandCategory: 'Thành Viên',
    usages: '[tên lệnh]',
    cooldowns: 5,
    envConfig: {
        autoUnsend: { status: true, timeOut: 90 }
    }
};

const { autoUnsend = this.config.envConfig.autoUnsend } = global.config == undefined ? {} : global.config.menu == undefined ? {} : global.config.menu;

function isAdminUser(senderID) {
    const { ADMINBOT } = global.config;
    return ADMINBOT.includes(senderID);
}

function filterAdminCommands(commands, senderID) {
    return commands.filter(cmd => {
        if (cmd.config.hasPermssion === 3 && !isAdminUser(senderID)) return false;
        return true;
    });
}

function getAllCommands(commands) {
    const categories = {};
    
    for (const [name, cmd] of commands) {
        const category = cmd.config.commandCategory || 'Khác';
        if (!categories[category]) {
            categories[category] = [];
        }
        categories[category].push({
            name: name,
            description: cmd.config.description || 'Không có mô tả',
            cooldowns: cmd.config.cooldowns || 0,
            hasPermssion: cmd.config.hasPermssion || 0,
            credits: cmd.config.credits || 'Unknown'
        });
    }
    
    // Sắp xếp theo tên lệnh
    for (const category in categories) {
        categories[category].sort((a, b) => a.name.localeCompare(b.name));
    }
    
    return categories;
}

function getPermissionText(permission) {
    switch (permission) {
        case 0: return 'Thành viên';
        case 1: return 'Quản trị viên nhóm';
        case 2: return 'Quản trị viên bot';
        case 3: return 'Admin bot';
        default: return 'Không xác định';
    }
}

module.exports.run = async function({ api, event, args }) {
    const { sendMessage: send, unsendMessage: un } = api;
    const { threadID: tid, messageID: mid, senderID: sid } = event;
    const { commands } = global.client;
    const threadSetting = global.data.threadData.get(parseInt(tid)) || {};
    const prefix = (threadSetting.hasOwnProperty("PREFIX")) ? threadSetting.PREFIX : global.config.PREFIX;

    // Lọc lệnh theo quyền
    const filteredCommands = filterAdminCommands(Array.from(commands.values()), sid);
    
    // Nếu có tham số, tìm lệnh cụ thể
    if (args.length >= 1) {
        const commandName = args.join(' ').toLowerCase();
        const command = commands.get(commandName);
        
        if (command && filteredCommands.includes(command)) {
            const commandInfo = `╭─────────────⭓
│📝 TÊN LỆNH: ${command.config.name}
│📄 MÔ TẢ: ${command.config.description}
│📚 DANH MỤC: ${command.config.commandCategory}
│⏱️ THỜI GIAN CHỜ: ${command.config.cooldowns}s
│👤 QUYỀN HẠN: ${getPermissionText(command.config.hasPermssion)}
│💻 TÁC GIẢ: ${command.config.credits}
│🔧 CÁCH DÙNG: ${prefix}${command.config.name} ${command.config.usages || ''}
╰─────────────⭓`;
            
            return send(commandInfo, tid, mid);
        } else {
            return send(`❌ Không tìm thấy lệnh "${commandName}" hoặc bạn không có quyền sử dụng lệnh này!`, tid, mid);
        }
    }

    // Hiển thị tất cả lệnh theo danh mục
    const allCategories = getAllCommands(new Map(filteredCommands.map(cmd => [cmd.config.name, cmd])));
    
    let message = `╭─────────────⭓
│🤖 DANH SÁCH TẤT CẢ LỆNH BOT
│📊 Tổng cộng: ${filteredCommands.length} lệnh
│🔰 Prefix: ${prefix}
│─────────────⭔\n`;

    let commandCount = 0;
    
    for (const [category, commands] of Object.entries(allCategories)) {
        message += `│\n│📂 ${category.toUpperCase()}\n│─────⭔\n`;
        
        for (const cmd of commands) {
            commandCount++;
            message += `│${commandCount}. ${cmd.name}\n`;
            message += `│   📄 ${cmd.description}\n`;
            message += `│   ⏱️ ${cmd.cooldowns}s | 👤 ${getPermissionText(cmd.hasPermssion)}\n`;
            message += `│\n`;
        }
    }

    message += `│─────────────⭔
│💡 Dùng: ${prefix}lệnh <tên lệnh> để xem chi tiết
│🗑️ Tự động gỡ sau: ${autoUnsend.timeOut}s
╰─────────────⭓`;

    return send(message, tid, (error, info) => {
        if (autoUnsend.status) {
            setTimeout(() => un(info.messageID), 1000 * autoUnsend.timeOut);
        }
    }, mid);
};


module.exports.config = {
    name: "gemini",
    version: "1.0.0",
    hasPermssion: 0,
    credits: "Admin",
    description: "Chat với Gemini AI",
    commandCategory: "AI",
    usages: "[câu hỏi]",
    cooldowns: 3,
};

const axios = require('axios');

module.exports.run = async function({ api, event, args }) {
    const { threadID, messageID } = event;
    
    if (!args[0]) {
        return api.sendMessage("⚠️ Vui lòng nhập câu hỏi để chat với Gemini AI!", threadID, messageID);
    }
    
    const question = args.join(" ");
    
    try {
        api.sendMessage("🤖 Gemini đang suy nghĩ...", threadID, messageID);
        
        const response = await axios.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=AIzaSyCiIQWDIvzwGoUwWVEGfI6lDhynF70Zf2Q`, {
            contents: [{
                parts: [{
                    text: question
                }]
            }],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 2048,
            }
        }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (response.data && response.data.candidates && response.data.candidates[0]) {
            const answer = response.data.candidates[0].content.parts[0].text;
            
            // Chia nhỏ message nếu quá dài
            if (answer.length > 2000) {
                const chunks = answer.match(/.{1,1900}/g) || [];
                for (let i = 0; i < chunks.length; i++) {
                    setTimeout(() => {
                        api.sendMessage(`🤖 Gemini AI (${i + 1}/${chunks.length}):\n\n${chunks[i]}`, threadID);
                    }, i * 1000);
                }
            } else {
                api.sendMessage(`🤖 Gemini AI:\n\n${answer}`, threadID, messageID);
            }
        } else {
            api.sendMessage("❌ Không thể lấy phản hồi từ Gemini AI", threadID, messageID);
        }
        
    } catch (error) {
        console.error("Gemini AI Error:", error.response?.data || error.message);
        api.sendMessage("❌ Lỗi khi kết nối với Gemini AI. Vui lòng thử lại sau!", threadID, messageID);
    }
};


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

const PremiumAI = require('../../includes/ai/premiumAI');
const premiumAI = new PremiumAI();

module.exports.config = {
    name: "gemini",
    version: "2.0.0",
    hasPermssion: 0,
    credits: "Premium Bot 5⭐",
    description: "Chat với Gemini AI cao cấp - Hỗ trợ đa nền tảng",
    commandCategory: "AI Premium",
    usages: "gemini <câu hỏi>",
    cooldowns: 3
};

module.exports.run = async function({ api, event, args }) {
    const { threadID, messageID, senderID } = event;
    
    if (!args[0]) {
        return api.sendMessage("⭐ **Gemini AI Premium 5⭐**\n\n🤖 Vui lòng nhập câu hỏi để chat với AI cao cấp!\n\n💡 **Tính năng:**\n- Nhớ ngữ cảnh cuộc hội thoại\n- Phân tích tâm trạng & phong cách\n- Trả lời thông minh theo từng nền tảng\n- Hỗ trợ đa ngôn ngữ\n\n📝 **Cách dùng:** /gemini <câu hỏi>", threadID, messageID);
    }
    
    const question = args.join(" ");
    
    try {
        // Hiển thị typing indicator
        api.sendTypingIndicator(threadID);
        
        // Gửi thông báo đang xử lý với animation
        const processingMsg = await api.sendMessage("⭐ **Gemini Premium đang xử lý...**\n\n🧠 Phân tích ngữ cảnh...\n🔍 Tìm kiếm thông tin...\n✨ Tạo phản hồi thông minh...", threadID);
        
        // Gọi AI cao cấp
        const answer = await premiumAI.smartResponse(senderID, question, 'facebook');
        
        // Xóa tin nhắn processing
        api.unsendMessage(processingMsg.messageID);
        
        // Format phản hồi đẹp
        const formattedAnswer = `⭐ **Gemini AI Premium 5⭐**\n\n${answer}\n\n───────────────\n🤖 AI thông minh | 💬 Nhớ ngữ cảnh | 🌐 Đa nền tảng`;
        
        // Chia nhỏ message nếu quá dài
        if (formattedAnswer.length > 2000) {
            const chunks = formattedAnswer.match(/.{1,1900}/g) || [];
            for (let i = 0; i < chunks.length; i++) {
                setTimeout(() => {
                    const chunkMsg = i === 0 ? chunks[i] : `⭐ **Tiếp tục (${i + 1}/${chunks.length})**\n\n${chunks[i]}`;
                    api.sendMessage(chunkMsg, threadID);
                }, i * 1000);
            }
        } else {
            api.sendMessage(formattedAnswer, threadID, messageID);
        }
        
        // Lưu thống kê sử dụng
        global.premiumStats = global.premiumStats || {};
        global.premiumStats.geminiUsage = (global.premiumStats.geminiUsage || 0) + 1;
        global.premiumStats.lastUsed = new Date().toISOString();
        
    } catch (error) {
        console.error('Gemini Premium Error:', error);
        api.sendMessage("❌ **Lỗi hệ thống AI**\n\n🔧 Hệ thống AI Premium đang gặp sự cố\n⏰ Vui lòng thử lại sau vài phút\n📞 Liên hệ admin nếu lỗi vẫn tiếp tục\n\n🤖 Bot vẫn hoạt động bình thường với các lệnh khác!", threadID, messageID);
    }th}):\n\n${chunks[i]}`, threadID);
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

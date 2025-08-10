
const axios = require('axios');

class PremiumAI {
    constructor() {
        this.models = {
            gemini: 'AIzaSyCiIQWDIvzwGoUwWVEGfI6lDhynF70Zf2Q',
            openai: process.env.OPENAI_API_KEY || '',
            claude: process.env.CLAUDE_API_KEY || ''
        };
        this.conversationHistory = new Map();
        this.userPreferences = new Map();
    }

    async smartResponse(userID, message, platform = 'facebook') {
        try {
            // Lấy lịch sử hội thoại
            let history = this.conversationHistory.get(userID) || [];
            
            // Thêm tin nhắn mới vào lịch sử
            history.push({ role: 'user', content: message, timestamp: Date.now(), platform });
            
            // Giới hạn lịch sử (giữ 10 tin nhắn gần nhất)
            if (history.length > 10) {
                history = history.slice(-10);
            }

            // Phân tích ngữ cảnh và tạo prompt thông minh
            const context = this.analyzeContext(history);
            const enhancedPrompt = this.createEnhancedPrompt(message, context, platform);

            // Gọi AI model tốt nhất có sẵn
            let response = await this.getBestAIResponse(enhancedPrompt);
            
            // Thêm phản hồi vào lịch sử
            history.push({ role: 'assistant', content: response, timestamp: Date.now(), platform });
            this.conversationHistory.set(userID, history);

            return response;
        } catch (error) {
            console.error('PremiumAI Error:', error);
            return "🤖 Xin lỗi, hệ thống AI đang gặp sự cố. Vui lòng thử lại sau!";
        }
    }

    analyzeContext(history) {
        // Phân tích ngữ cảnh cuộc hội thoại
        const recentMessages = history.slice(-5);
        const topics = this.extractTopics(recentMessages);
        const mood = this.analyzeMood(recentMessages);
        const userStyle = this.analyzeUserStyle(recentMessages);

        return { topics, mood, userStyle };
    }

    createEnhancedPrompt(message, context, platform) {
        const systemPrompt = `
Bạn là một AI assistant thông minh, thân thiện và hữu ích. 
Nền tảng hiện tại: ${platform}
Ngữ cảnh cuộc hội thoại: ${JSON.stringify(context)}
Hãy trả lời một cách tự nhiên, phù hợp với ngữ cảnh và phong cách người dùng.
Sử dụng emoji phù hợp và giữ câu trả lời ngắn gọn nhưng đầy đủ thông tin.
`;

        return `${systemPrompt}\n\nTin nhắn từ người dùng: ${message}`;
    }

    async getBestAIResponse(prompt) {
        // Thử Gemini trước (free và mạnh)
        try {
            const geminiResponse = await this.callGemini(prompt);
            if (geminiResponse) return geminiResponse;
        } catch (error) {
            console.log('Gemini failed, trying backup...');
        }

        // Fallback responses
        return this.generateFallbackResponse(prompt);
    }

    async callGemini(prompt) {
        try {
            const response = await axios.post(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${this.models.gemini}`,
                {
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.8,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 1000,
                    }
                },
                { headers: { 'Content-Type': 'application/json' } }
            );

            if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
                return response.data.candidates[0].content.parts[0].text;
            }
        } catch (error) {
            throw error;
        }
    }

    extractTopics(messages) {
        // Logic trích xuất chủ đề từ tin nhắn
        const topics = [];
        const keywords = ['game', 'học tập', 'giải trí', 'tin tức', 'thời tiết', 'âm nhạc'];
        
        messages.forEach(msg => {
            if (msg.role === 'user') {
                keywords.forEach(keyword => {
                    if (msg.content.toLowerCase().includes(keyword)) {
                        topics.push(keyword);
                    }
                });
            }
        });

        return [...new Set(topics)];
    }

    analyzeMood(messages) {
        // Phân tích tâm trạng người dùng
        const positiveWords = ['vui', 'hạnh phúc', 'tuyệt vời', 'cảm ơn', '😊', '😄', '👍'];
        const negativeWords = ['buồn', 'tệ', 'khó chịu', 'tức giận', '😢', '😠', '👎'];
        
        let positiveScore = 0;
        let negativeScore = 0;

        messages.forEach(msg => {
            if (msg.role === 'user') {
                positiveWords.forEach(word => {
                    if (msg.content.toLowerCase().includes(word)) positiveScore++;
                });
                negativeWords.forEach(word => {
                    if (msg.content.toLowerCase().includes(word)) negativeScore++;
                });
            }
        });

        if (positiveScore > negativeScore) return 'positive';
        if (negativeScore > positiveScore) return 'negative';
        return 'neutral';
    }

    analyzeUserStyle(messages) {
        // Phân tích phong cách giao tiếp
        const userMessages = messages.filter(msg => msg.role === 'user');
        const avgLength = userMessages.reduce((sum, msg) => sum + msg.content.length, 0) / userMessages.length;
        
        return {
            verbosity: avgLength > 50 ? 'verbose' : 'concise',
            formality: this.detectFormality(userMessages),
            emojiUsage: this.detectEmojiUsage(userMessages)
        };
    }

    detectFormality(messages) {
        const formalWords = ['anh', 'chị', 'em', 'xin chào', 'cảm ơn', 'vui lòng'];
        const informalWords = ['ê', 'mày', 'tao', 'ok', 'bye', 'hi'];
        
        let formalCount = 0;
        let informalCount = 0;

        messages.forEach(msg => {
            formalWords.forEach(word => {
                if (msg.content.toLowerCase().includes(word)) formalCount++;
            });
            informalWords.forEach(word => {
                if (msg.content.toLowerCase().includes(word)) informalCount++;
            });
        });

        return formalCount > informalCount ? 'formal' : 'informal';
    }

    detectEmojiUsage(messages) {
        const emojiRegex = /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/gu;
        
        let emojiCount = 0;
        messages.forEach(msg => {
            const emojis = msg.content.match(emojiRegex);
            if (emojis) emojiCount += emojis.length;
        });

        return emojiCount > 3 ? 'high' : emojiCount > 0 ? 'medium' : 'low';
    }

    generateFallbackResponse(prompt) {
        const responses = [
            "🤖 Tôi đang học hỏi để trả lời bạn tốt hơn!",
            "🌟 Câu hỏi thú vị! Hãy để tôi suy nghĩ một chút...",
            "💭 Hmm, đây là một chủ đề hay. Bạn có thể nói rõ hơn không?",
            "🚀 Bot đang nâng cấp để phục vụ bạn tốt hơn!",
            "⭐ Cảm ơn bạn đã tin tưởng bot 5⭐!"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Lưu preferences người dùng
    saveUserPreference(userID, key, value) {
        if (!this.userPreferences.has(userID)) {
            this.userPreferences.set(userID, {});
        }
        this.userPreferences.get(userID)[key] = value;
    }

    getUserPreference(userID, key) {
        return this.userPreferences.get(userID)?.[key];
    }
}

module.exports = PremiumAI;

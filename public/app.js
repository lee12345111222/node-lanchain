// API 基础 URL
const API_BASE_URL = 'http://localhost:3009/api';

// DOM 元素
const elements = {
    // 标签页
    tabs: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    
    // 智能问答
    chatMessages: document.getElementById('chatMessages'),
    chatInput: document.getElementById('chatInput'),
    chatSendBtn: document.getElementById('chatSendBtn'),
    
    // 对话练习
    conversationMessages: document.getElementById('conversationMessages'),
    conversationInput: document.getElementById('conversationInput'),
    conversationSendBtn: document.getElementById('conversationSendBtn'),
    clearMemoryBtn: document.getElementById('clearMemoryBtn'),
    
    // 学习计划
    planForm: document.getElementById('planForm'),
    planResult: document.getElementById('planResult'),
    
    // 练习生成
    exerciseForm: document.getElementById('exerciseForm'),
    exerciseResult: document.getElementById('exerciseResult'),
    
    // 知识总结
    summaryForm: document.getElementById('summaryForm'),
    summaryResult: document.getElementById('summaryResult'),
    
    // 加载和提示
    loading: document.getElementById('loading'),
    errorToast: document.getElementById('errorToast'),
    successToast: document.getElementById('successToast'),
    errorMessage: document.getElementById('errorMessage'),
    successMessage: document.getElementById('successMessage'),
};

// 工具函数
const utils = {
    // 显示加载
    showLoading() {
        elements.loading.classList.remove('hidden');
    },
    
    // 隐藏加载
    hideLoading() {
        elements.loading.classList.add('hidden');
    },
    
    // 显示错误提示
    showError(message) {
        elements.errorMessage.textContent = message;
        elements.errorToast.classList.remove('hidden');
        setTimeout(() => {
            elements.errorToast.classList.add('hidden');
        }, 5000);
    },
    
    // 显示成功提示
    showSuccess(message) {
        elements.successMessage.textContent = message;
        elements.successToast.classList.remove('hidden');
        setTimeout(() => {
            elements.successToast.classList.add('hidden');
        }, 3000);
    },
    
    // API 请求
    async apiRequest(endpoint, method = 'GET', data = null) {
        try {
            const options = {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
            };
            
            if (data) {
                options.body = JSON.stringify(data);
            }
            
            const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.error || '请求失败');
            }
            
            return result;
        } catch (error) {
            console.error('API 请求错误:', error);
            throw error;
        }
    },
    
    // 添加消息到聊天框
    addMessage(container, content, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = isUser ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        const p = document.createElement('p');
        p.textContent = content;
        messageContent.appendChild(p);
        
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(messageContent);
        
        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
    },
    
    // 格式化结果内容
    formatResult(content) {
        // 将换行符转换为 <br>
        return content.replace(/\n/g, '<br>');
    },
    
    // 显示结果
    showResult(container, title, content) {
        container.innerHTML = `
            <h3>${title}</h3>
            <div class="result-content">${this.formatResult(content)}</div>
        `;
        container.classList.add('active');
        container.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },
};

// 标签页切换
elements.tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const tabId = tab.dataset.tab;
        
        // 更新标签按钮状态
        elements.tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // 更新内容区域
        elements.tabContents.forEach(content => {
            content.classList.remove('active');
        });
        document.getElementById(tabId).classList.add('active');
    });
});

// 智能问答功能
async function handleChatSubmit() {
    const question = elements.chatInput.value.trim();
    if (!question) return;
    
    // 添加用户消息
    utils.addMessage(elements.chatMessages, question, true);
    elements.chatInput.value = '';
    elements.chatSendBtn.disabled = true;
    
    try {
        utils.showLoading();
        const result = await utils.apiRequest('/ask', 'POST', { question });
        utils.addMessage(elements.chatMessages, result.answer);
    } catch (error) {
        utils.showError(error.message || '提问失败，请稍后重试');
        utils.addMessage(elements.chatMessages, '抱歉，我遇到了一些问题，请稍后再试。', false);
    } finally {
        utils.hideLoading();
        elements.chatSendBtn.disabled = false;
        elements.chatInput.focus();
    }
}

elements.chatSendBtn.addEventListener('click', handleChatSubmit);
elements.chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleChatSubmit();
    }
});

// 对话练习功能
async function handleConversationSubmit() {
    const message = elements.conversationInput.value.trim();
    if (!message) return;
    
    // 添加用户消息
    utils.addMessage(elements.conversationMessages, message, true);
    elements.conversationInput.value = '';
    elements.conversationSendBtn.disabled = true;
    
    try {
        utils.showLoading();
        const result = await utils.apiRequest('/chat', 'POST', { message });
        utils.addMessage(elements.conversationMessages, result.response);
    } catch (error) {
        utils.showError(error.message || '对话失败，请稍后重试');
        utils.addMessage(elements.conversationMessages, '抱歉，我遇到了一些问题，请稍后再试。', false);
    } finally {
        utils.hideLoading();
        elements.conversationSendBtn.disabled = false;
        elements.conversationInput.focus();
    }
}

elements.conversationSendBtn.addEventListener('click', handleConversationSubmit);
elements.conversationInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleConversationSubmit();
    }
});

// 清除记忆
elements.clearMemoryBtn.addEventListener('click', async () => {
    if (!confirm('确定要清除对话记忆吗？这将删除所有对话历史。')) {
        return;
    }
    
    try {
        utils.showLoading();
        await utils.apiRequest('/memory/clear', 'POST');
        utils.showSuccess('对话记忆已清除');
        
        // 清空消息（保留欢迎消息）
        elements.conversationMessages.innerHTML = `
            <div class="message bot-message">
                <div class="message-avatar">
                    <i class="fas fa-user-tie"></i>
                </div>
                <div class="message-content">
                    <p>💬 你好！我是 English Buddy，你的英语学习伙伴。我们可以用英语或中文对话，我会帮助你提高英语水平。让我们开始吧！</p>
                </div>
            </div>
        `;
    } catch (error) {
        utils.showError(error.message || '清除记忆失败');
    } finally {
        utils.hideLoading();
    }
});

// 学习计划生成
elements.planForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const goal = document.getElementById('planGoal').value.trim();
    const level = document.getElementById('planLevel').value;
    const timeAvailable = document.getElementById('planTime').value.trim();
    
    if (!goal || !timeAvailable) {
        utils.showError('请填写所有必填项');
        return;
    }
    
    const submitBtn = elements.planForm.querySelector('.submit-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 生成中...';
    
    try {
        utils.showLoading();
        const result = await utils.apiRequest('/plan', 'POST', {
            goal,
            level,
            timeAvailable,
        });
        utils.showResult(elements.planResult, '📚 你的个性化学习计划', result.plan);
        utils.showSuccess('学习计划生成成功！');
    } catch (error) {
        utils.showError(error.message || '生成学习计划失败');
        elements.planResult.classList.remove('active');
    } finally {
        utils.hideLoading();
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-magic"></i> 生成学习计划';
    }
});

// 练习生成
elements.exerciseForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const topic = document.getElementById('exerciseTopic').value.trim();
    const difficulty = document.getElementById('exerciseDifficulty').value;
    
    if (!topic) {
        utils.showError('请输入知识点');
        return;
    }
    
    const submitBtn = elements.exerciseForm.querySelector('.submit-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 生成中...';
    
    try {
        utils.showLoading();
        const result = await utils.apiRequest('/exercise', 'POST', {
            topic,
            difficulty,
        });
        utils.showResult(elements.exerciseResult, '📝 练习题', result.exercise);
        utils.showSuccess('练习题生成成功！');
    } catch (error) {
        utils.showError(error.message || '生成练习题失败');
        elements.exerciseResult.classList.remove('active');
    } finally {
        utils.hideLoading();
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-magic"></i> 生成练习题';
    }
});

// 知识总结
elements.summaryForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const topic = document.getElementById('summaryTopic').value.trim();
    
    if (!topic) {
        utils.showError('请输入主题');
        return;
    }
    
    const submitBtn = elements.summaryForm.querySelector('.submit-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 总结中...';
    
    try {
        utils.showLoading();
        const result = await utils.apiRequest('/summarize', 'POST', {
            topic,
        });
        utils.showResult(elements.summaryResult, `📖 ${topic} 知识点总结`, result.summary);
        utils.showSuccess('知识点总结生成成功！');
    } catch (error) {
        utils.showError(error.message || '生成总结失败');
        elements.summaryResult.classList.remove('active');
    } finally {
        utils.hideLoading();
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-magic"></i> 生成总结';
    }
});

// 页面加载时检查 API 连接
window.addEventListener('load', async () => {
    try {
        const result = await utils.apiRequest('/health');
        console.log('API 连接正常:', result);
    } catch (error) {
        utils.showError('无法连接到服务器，请确保后端服务已启动');
        console.error('API 连接失败:', error);
    }
});

// 防止表单意外提交
document.querySelectorAll('form').forEach(form => {
    form.addEventListener('submit', (e) => {
        // 已经在各自的处理函数中处理了
    });
});



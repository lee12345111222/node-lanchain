/**
 * 应用入口文件
 */
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { EnglishLearningApp } from './app.js';
import { createApiRoutes } from './routes/api.js';
import { config } from './config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务（前端页面）
app.use(express.static(path.join(__dirname, '../public')));

// 创建应用实例
const englishApp = new EnglishLearningApp();

// API 路由
app.use('/api', createApiRoutes(englishApp));

// API 文档路由（JSON 格式）
app.get('/api-doc', (req, res) => {
  res.json({
    message: '英语学习 AI 应用',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      ask: 'POST /api/ask',
      chat: 'POST /api/chat',
      plan: 'POST /api/plan',
      exercise: 'POST /api/exercise',
      summarize: 'POST /api/summarize',
      search: 'POST /api/search',
      knowledge: 'POST /api/knowledge',
      clearMemory: 'POST /api/memory/clear',
    },
  });
});

// 启动服务器
async function startServer() {
  try {
    // 初始化应用
    await englishApp.initialize();

    // 启动 HTTP 服务器
    app.listen(config.app.port, () => {
      console.log(`
╔═══════════════════════════════════════════════════════╗
║     🎓 英语学习 AI 应用已启动                        ║
║                                                       ║
║     🌐 前端页面: http://localhost:${config.app.port}              ║
║     📚 API 文档: http://localhost:${config.app.port}/api-doc       ║
║                                                       ║
║     提示: 请确保已设置 OPENAI_API_KEY 环境变量       ║
╚═══════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('❌ 启动失败:', error);
    if (error.message.includes('API key')) {
      console.error(`
⚠️  请设置 OPENAI_API_KEY 环境变量：
   1. 复制 .env.example 为 .env
   2. 在 .env 中填入你的 OpenAI API Key
   3. 重新启动应用
      `);
    }
    process.exit(1);
  }
}

startServer();


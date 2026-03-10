# 🚀 快速开始指南

## 5 分钟快速上手

### 步骤 1: 安装依赖

```bash
npm install
```

### 步骤 2: 配置 API Key

创建 `.env` 文件：

```bash
cp .env.example .env
```

编辑 `.env`，填入你的 OpenAI API Key：

```
OPENAI_API_KEY=sk-your-api-key-here
```

> 💡 获取 API Key: https://platform.openai.com/api-keys

### 步骤 3: 启动应用

```bash
npm start
```

看到以下输出表示启动成功：

```
╔═══════════════════════════════════════════════════════╗
║     🎓 英语学习 AI 应用已启动                        ║
║                                                       ║
║     📍 服务地址: http://localhost:3000              ║
╚═══════════════════════════════════════════════════════╝
```

### 步骤 4: 测试应用

#### 方式 1: 使用 curl

```bash
# 健康检查
curl http://localhost:3000/api/health

# 提问
curl -X POST http://localhost:3000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "什么是现在完成时？"}'
```

#### 方式 2: 使用测试脚本

```bash
npm test
```

#### 方式 3: 运行示例代码

```bash
npm run example
```

#### 方式 4: 使用 Postman 或浏览器

访问 `http://localhost:3000` 查看 API 文档。

## 常用 API 调用示例

### 1. 提问（RAG）

```bash
curl -X POST http://localhost:3000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "现在完成时和一般过去时有什么区别？"}'
```

### 2. 对话（带记忆）

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "我想提高英语口语"}'
```

### 3. 生成学习计划

```bash
curl -X POST http://localhost:3000/api/plan \
  -H "Content-Type: application/json" \
  -d '{
    "goal": "提高英语口语",
    "level": "中级",
    "timeAvailable": "每天1小时"
  }'
```

### 4. 生成练习题

```bash
curl -X POST http://localhost:3000/api/exercise \
  -H "Content-Type: application/json" \
  -d '{
    "topic": "现在完成时",
    "difficulty": "中级"
  }'
```

### 5. 搜索知识库

```bash
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{
    "query": "现在完成时",
    "k": 3
  }'
```

## 在代码中使用

```javascript
import { EnglishLearningApp } from './src/app.js';

const app = new EnglishLearningApp();

// 初始化
await app.initialize();

// 提问
const answer = await app.askQuestion('什么是现在完成时？');
console.log(answer);

// 对话
const response = await app.chat('我想提高英语口语');
console.log(response);
```

## 常见问题

### Q: 提示 "API key" 错误？

A: 确保已正确设置 `OPENAI_API_KEY` 环境变量，并且 API Key 有效。

### Q: 如何添加自己的知识库？

A: 将 `.txt` 或 `.md` 文件放入 `knowledge-base/` 目录，重启应用即可。

### Q: 如何修改端口？

A: 在 `.env` 文件中设置 `PORT=你的端口号`。

### Q: 支持其他 LLM 吗？

A: 可以，LangChain 支持多种 LLM。修改 `src/services/chains.js` 中的模型配置即可。

## 下一步

- 📖 阅读 [README.md](./README.md) 了解详细功能
- 🏗️ 查看 [ARCHITECTURE.md](./ARCHITECTURE.md) 了解架构设计
- 🔧 查看 [优化建议](./README.md#可优化点) 进行性能优化

## 需要帮助？

- 查看 [LangChain JS/TS 中文文档](https://js.langchain.com.cn/docs/)
- 提交 Issue 到项目仓库



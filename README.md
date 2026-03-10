# 🎓 英语趣味学习 AI 应用

基于 LangChain JS/TS 构建的智能英语学习助手，集成了知识库、向量数据库、多种链（Chains）等核心组件。

## 📋 目录

- [功能特性](#功能特性)
- [技术架构](#技术架构)
- [核心知识点](#核心知识点)
- [快速开始](#快速开始)
- [API 文档](#api-文档)
- [可优化点](#可优化点)

## ✨ 功能特性

### 后端功能
- 🤖 **智能问答**：基于 RAG（检索增强生成）技术，结合知识库回答问题
- 💬 **多轮对话**：支持上下文记忆的对话功能
- 📚 **学习计划生成**：根据用户需求生成个性化学习计划
- 📝 **练习生成**：自动生成针对性的练习题
- 🔍 **知识检索**：基于向量相似度的知识库搜索
- 📖 **知识点总结**：自动总结学习材料中的关键知识点

### 前端功能
- 🎨 **现代化 UI**：美观的 Web 界面，支持所有核心功能
- 📱 **响应式设计**：完美适配桌面和移动设备
- 💬 **实时交互**：流畅的聊天界面和即时反馈
- 🎯 **多标签页**：清晰的功能分类和切换
- ⚡ **快速响应**：优化的用户体验和加载提示

## 🏗️ 技术架构

```
┌─────────────────────────────────────────┐
│          Express API Server             │
└─────────────────┬───────────────────────┘
                  │
┌─────────────────▼───────────────────────┐
│      EnglishLearningApp (主应用)         │
└─────┬───────────┬───────────┬───────────┘
      │           │           │
┌─────▼─────┐ ┌──▼──────┐ ┌──▼──────────┐
│ 知识库服务 │ │向量存储 │ │  链服务     │
│Knowledge  │ │Vector   │ │  Chains     │
│  Base     │ │ Store   │ │             │
└───────────┘ └─────────┘ └─────────────┘
      │           │           │
      │           │           │
┌─────▼───────────▼───────────▼──────────┐
│         LangChain Core                  │
│  - Document Loaders                     │
│  - Text Splitters                       │
│  - Embeddings (OpenAI)                  │
│  - Vector Stores                        │
│  - LLM (ChatOpenAI)                     │
│  - Chains                               │
│  - Memory                               │
└─────────────────────────────────────────┘
```

## 📚 核心知识点

### 1. 知识库（Knowledge Base）

**位置**：`src/services/knowledgeBase.js`

**功能**：
- 文档加载：从文件或目录加载学习材料
- 文本分割：将长文档分割成适合向量化的小块
- 元数据管理：为每个文档添加来源、类型等元数据

**关键技术**：
- `RecursiveCharacterTextSplitter`：递归字符分割器
  - `chunkSize`: 每个块的最大字符数（默认 1000）
  - `chunkOverlap`: 块之间的重叠字符数（默认 200），保持上下文连贯性
  - `separators`: 分割符优先级列表

**示例**：
```javascript
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
  separators: ['\n\n', '\n', '。', '.', ' ', '']
});
```

### 2. 向量数据库（Vector Database）

**位置**：`src/services/vectorStore.js`

**功能**：
- 文档向量化：使用嵌入模型将文本转换为向量
- 相似度搜索：基于余弦相似度查找相关文档
- 持久化存储：支持保存和加载向量数据

**关键技术**：
- **嵌入模型（Embeddings）**：
  - 使用 OpenAI 的 `text-embedding-ada-002` 模型
  - 将文本转换为 1536 维的向量
  - 语义相似的文本在向量空间中距离更近

- **向量存储（Vector Store）**：
  - `MemoryVectorStore`：内存向量存储（适合开发和小规模数据）
  - 生产环境建议使用：Pinecone、Weaviate、Chroma、Qdrant 等

- **相似度搜索**：
  - `similaritySearch(query, k)`: 返回最相似的 k 个文档
  - `similaritySearchWithScore(query, k)`: 返回文档和相似度分数

**工作流程**：
```
文档 → 文本分割 → 嵌入向量化 → 存储到向量数据库
                                    ↓
查询 → 向量化 → 相似度搜索 → 返回相关文档
```

### 3. 链（Chains）

**位置**：`src/services/chains.js`

**链的概念**：
链是将多个组件串联起来执行复杂任务的方式。每个链包含多个步骤，数据在这些步骤间流转。

#### 3.1 RAG 链（检索增强生成）

**流程**：
```
用户问题 
  → 向量化查询
  → 在向量数据库中检索相关文档
  → 将检索到的文档作为上下文
  → 填充提示模板
  → LLM 生成回答
  → 返回结果
```

**优势**：
- 结合知识库的准确信息和 LLM 的生成能力
- 减少幻觉（Hallucination）
- 可以引用具体来源

**代码示例**：
```javascript
const ragChain = RunnableSequence.from([
  {
    context: retriever.pipe(formatDocumentsAsString),
    question: new RunnablePassthrough(),
  },
  promptTemplate,
  llm,
  new StringOutputParser(),
]);
```

#### 3.2 对话链（带记忆）

**功能**：
- 保持多轮对话的上下文
- 使用 `BufferMemory` 存储对话历史
- 每次对话都会参考之前的对话内容

#### 3.3 其他链类型

- **学习计划生成链**：根据用户需求生成个性化计划
- **练习生成链**：基于知识点生成练习题
- **总结链**：从文档中提取关键信息

### 4. 记忆管理（Memory）

**位置**：`src/services/memory.js`

**功能**：
- 存储对话历史
- 在多轮对话中保持上下文
- 支持清除记忆

**类型**：
- `BufferMemory`：简单的对话历史存储
- 其他选项：`ConversationSummaryMemory`（总结式记忆，适合长对话）

### 5. 提示工程（Prompt Engineering）

**重要性**：
提示模板的质量直接影响 LLM 的输出质量。

**最佳实践**：
- 明确角色定位（"你是一位专业的英语学习助手"）
- 提供清晰的指令
- 包含示例（Few-shot learning）
- 指定输出格式
- 使用分隔符区分不同部分

**示例**：
```javascript
const prompt = `
你是一位专业的英语学习助手。

上下文：{context}
问题：{question}

要求：
1. 准确、清晰
2. 举例说明
3. 使用表情符号
`;
```

## 🚀 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并填入你的 OpenAI API Key：

```bash
cp .env.example .env
```

编辑 `.env`：
```
OPENAI_API_KEY=your_openai_api_key_here
```

### 3. 准备知识库（可选）

将你的英语学习材料（.txt 或 .md 格式）放入 `knowledge-base/` 目录。

如果目录为空，应用会使用内置的示例文档。

### 4. 启动应用

```bash
npm start
```

应用将在 `http://localhost:3000` 启动。

### 5. 访问前端页面

在浏览器中打开：`http://localhost:3000`

前端页面提供了完整的用户界面，包括：
- 智能问答
- 对话练习
- 学习计划生成
- 练习生成
- 知识总结

### 6. 测试 API（可选）

使用 curl 或 Postman 测试：

```bash
# 健康检查
curl http://localhost:3000/api/health

# 提问
curl -X POST http://localhost:3000/api/ask \
  -H "Content-Type: application/json" \
  -d '{"question": "什么是现在完成时？"}'

# 对话
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "我想提高英语口语"}'
```

> 💡 推荐使用前端页面进行交互，体验更佳！

## 📖 API 文档

### GET `/api/health`
健康检查

**响应**：
```json
{
  "status": "ok",
  "message": "英语学习 AI 应用运行中"
}
```

### POST `/api/ask`
使用 RAG 链回答问题

**请求体**：
```json
{
  "question": "什么是现在完成时？"
}
```

**响应**：
```json
{
  "question": "什么是现在完成时？",
  "answer": "..."
}
```

### POST `/api/chat`
多轮对话（带记忆）

**请求体**：
```json
{
  "message": "我想提高英语口语"
}
```

### POST `/api/plan`
生成学习计划

**请求体**：
```json
{
  "goal": "提高英语口语",
  "level": "中级",
  "timeAvailable": "每天1小时"
}
```

### POST `/api/exercise`
生成练习题

**请求体**：
```json
{
  "topic": "现在完成时",
  "difficulty": "中级"
}
```

### POST `/api/summarize`
总结知识点

**请求体**：
```json
{
  "topic": "英语时态"
}
```

### POST `/api/search`
搜索知识库

**请求体**：
```json
{
  "query": "现在完成时",
  "k": 4
}
```

### POST `/api/knowledge`
添加新知识

**请求体**：
```json
{
  "content": "新知识点内容...",
  "metadata": {
    "topic": "语法",
    "level": "初级"
  }
}
```

### POST `/api/memory/clear`
清除对话记忆

## 🔧 可优化点

### 1. 向量数据库优化

**当前**：使用 `MemoryVectorStore`（内存存储）

**优化方案**：
- **生产环境**：迁移到持久化向量数据库
  - **Pinecone**：托管服务，易于使用
  - **Weaviate**：开源，功能强大
  - **Chroma**：轻量级，适合中小规模
  - **Qdrant**：高性能，支持过滤

**优势**：
- 数据持久化
- 支持大规模数据
- 更好的性能
- 支持元数据过滤

**示例（Pinecone）**：
```javascript
import { Pinecone } from '@pinecone-database/pinecone';
import { PineconeStore } from '@langchain/pinecone';

const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });
const vectorStore = await PineconeStore.fromDocuments(
  documents,
  embeddings,
  { pineconeIndex: index }
);
```

### 2. 检索优化

**当前问题**：
- 固定返回 k 个文档，可能包含不相关内容
- 没有考虑文档的相似度阈值

**优化方案**：
- **相似度阈值过滤**：只返回相似度高于阈值的文档
- **混合检索**：结合关键词搜索和向量搜索（Hybrid Search）
- **重排序（Re-ranking）**：使用更强大的模型对检索结果重新排序
- **查询扩展**：使用 LLM 扩展用户查询，提高检索准确性

**示例**：
```javascript
// 带阈值的检索
const results = await vectorStore.similaritySearchWithScore(query, k);
const filtered = results.filter(([doc, score]) => score > 0.7);
```

### 3. 提示优化

**优化方向**：
- **Few-shot Learning**：在提示中包含示例
- **Chain-of-Thought**：引导模型逐步思考
- **角色扮演**：更明确的角色定义
- **输出格式约束**：使用 JSON Schema 约束输出格式

**示例**：
```javascript
const prompt = `
你是一位专业的英语教师。

示例对话：
用户：什么是现在完成时？
助手：现在完成时表示过去发生但对现在有影响的动作。例如：I have finished my homework.（我已经完成作业了）

现在回答用户问题：
用户：{question}
助手：
`;
```

### 4. 记忆优化

**当前**：使用 `BufferMemory`，所有对话都存储

**优化方案**：
- **ConversationSummaryMemory**：对长对话进行总结，节省 token
- **ConversationBufferWindowMemory**：只保留最近 N 轮对话
- **向量存储记忆**：将记忆存储在向量数据库中，支持语义搜索
- **多用户记忆隔离**：为每个用户创建独立的记忆实例

**示例**：
```javascript
import { ConversationSummaryMemory } from 'langchain/memory';

const memory = new ConversationSummaryMemory({
  llm: chatModel,
  returnMessages: true,
  memoryKey: 'history',
});
```

### 5. 链优化

**优化方向**：
- **条件链（Conditional Chains）**：根据条件选择不同的处理路径
- **并行执行**：使用 `RunnableParallel` 并行执行多个任务
- **错误处理**：添加重试机制和错误恢复
- **流式输出**：使用 `stream()` 实现实时响应

**示例（流式输出）**：
```javascript
const stream = await chain.stream(question);
for await (const chunk of stream) {
  process.stdout.write(chunk);
}
```

### 6. 性能优化

**优化点**：
- **批量处理**：批量处理文档嵌入，减少 API 调用
- **缓存机制**：缓存常见问题的答案
- **异步处理**：使用异步处理长时间任务
- **连接池**：复用数据库连接

### 7. 监控和日志

**建议添加**：
- **LangSmith 集成**：追踪链的执行过程
- **性能监控**：记录响应时间、token 使用量
- **错误追踪**：记录和追踪错误
- **用户行为分析**：分析用户使用模式

**示例（LangSmith）**：
```javascript
import { Client } from 'langsmith';

const client = new Client({
  apiKey: process.env.LANGSMITH_API_KEY,
});

// LangChain 会自动追踪链的执行
```

### 8. 安全性优化

**建议**：
- **API 密钥管理**：使用密钥管理服务（如 AWS Secrets Manager）
- **输入验证**：验证和清理用户输入
- **速率限制**：防止 API 滥用
- **内容过滤**：过滤不当内容

### 9. 用户体验优化

**建议**：
- **流式响应**：实时显示生成内容
- **进度指示**：显示处理进度
- **错误提示**：友好的错误信息
- **多语言支持**：支持多种语言界面

### 10. 知识库管理优化

**建议**：
- **版本控制**：跟踪知识库的变更
- **自动更新**：定期更新知识库内容
- **质量评估**：评估文档质量，过滤低质量内容
- **分类标签**：为文档添加更丰富的元数据

## 📚 参考资源

- [LangChain JS/TS 中文文档](https://js.langchain.com.cn/docs/)
- [LangChain 官方文档](https://js.langchain.com/)
- [OpenAI API 文档](https://platform.openai.com/docs)
- [向量数据库对比](https://www.pinecone.io/learn/vector-database/)

## 📝 许可证

MIT

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**Happy Learning! 🎓**


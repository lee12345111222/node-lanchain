# 🏗️ 架构设计文档

## 系统架构概览

本应用采用模块化设计，将不同功能分离到独立的服务模块中，便于维护和扩展。

## 目录结构

```
node-lanchain/
├── src/
│   ├── config/           # 配置管理
│   │   └── index.js
│   ├── services/         # 核心服务
│   │   ├── knowledgeBase.js   # 知识库管理
│   │   ├── vectorStore.js     # 向量数据库
│   │   ├── chains.js          # 链服务
│   │   └── memory.js          # 记忆管理
│   ├── routes/           # API 路由
│   │   └── api.js
│   ├── scripts/          # 工具脚本
│   │   └── test.js
│   ├── app.js            # 主应用类
│   └── index.js          # 入口文件
├── knowledge-base/       # 知识库文件
│   ├── grammar_tenses.txt
│   ├── vocabulary_daily.txt
│   └── learning_methods.txt
├── package.json
├── README.md
└── ARCHITECTURE.md
```

## 核心模块详解

### 1. 配置模块 (`config/index.js`)

**职责**：
- 统一管理环境变量
- 提供应用配置接口

**设计模式**：单例模式

### 2. 知识库服务 (`services/knowledgeBase.js`)

**职责**：
- 文档加载和解析
- 文本分割
- 元数据管理

**关键类**：
- `KnowledgeBaseService`：知识库服务主类

**主要方法**：
- `loadDocumentFromFile()`: 从文件加载文档
- `loadDocumentsFromDirectory()`: 从目录加载所有文档
- `splitDocuments()`: 分割文档为小块
- `createDocument()`: 创建新文档

### 3. 向量存储服务 (`services/vectorStore.js`)

**职责**：
- 文档向量化
- 向量存储管理
- 相似度搜索

**关键类**：
- `VectorStoreService`：向量存储服务主类

**技术栈**：
- `OpenAIEmbeddings`：文本嵌入模型
- `MemoryVectorStore`：内存向量存储

**主要方法**：
- `createVectorStore()`: 创建向量存储
- `addDocuments()`: 添加文档
- `similaritySearch()`: 相似度搜索
- `similaritySearchWithScore()`: 带分数的搜索

### 4. 链服务 (`services/chains.js`)

**职责**：
- 创建和管理各种链
- 提示模板管理
- LLM 调用封装

**关键类**：
- `ChainService`：链服务主类

**链类型**：
1. **RAG 链**：检索增强生成
2. **对话链**：多轮对话
3. **学习计划链**：生成学习计划
4. **练习生成链**：生成练习题
5. **总结链**：知识点总结
6. **直接链**：直接调用 LLM

**技术栈**：
- `ChatOpenAI`：OpenAI 聊天模型
- `PromptTemplate`：提示模板
- `RunnableSequence`：链式执行
- `StringOutputParser`：输出解析

### 5. 记忆服务 (`services/memory.js`)

**职责**：
- 对话历史管理
- 上下文保持

**关键类**：
- `MemoryService`：记忆服务主类

**技术栈**：
- `BufferMemory`：缓冲区记忆

### 6. 主应用 (`app.js`)

**职责**：
- 整合所有服务
- 提供统一的应用接口
- 管理应用生命周期

**关键类**：
- `EnglishLearningApp`：主应用类

**主要方法**：
- `initialize()`: 初始化应用
- `askQuestion()`: 提问
- `chat()`: 对话
- `generateLearningPlan()`: 生成学习计划
- `generateExercise()`: 生成练习
- `summarizeTopic()`: 总结知识点
- `addKnowledge()`: 添加知识
- `searchKnowledge()`: 搜索知识

## 数据流

### RAG 流程

```
用户问题
  ↓
向量化查询
  ↓
向量数据库检索 (相似度搜索)
  ↓
获取相关文档块
  ↓
填充提示模板 (上下文 + 问题)
  ↓
调用 LLM
  ↓
解析输出
  ↓
返回答案
```

### 对话流程

```
用户输入
  ↓
加载对话历史
  ↓
填充提示模板 (历史 + 当前输入)
  ↓
调用 LLM
  ↓
保存对话到记忆
  ↓
返回响应
```

## 设计模式

### 1. 服务模式 (Service Pattern)

每个功能模块都封装为独立服务，职责单一，便于测试和维护。

### 2. 依赖注入

服务之间通过构造函数注入依赖，降低耦合度。

### 3. 链式调用 (Chain Pattern)

使用 LangChain 的链模式，将多个步骤串联执行。

## 扩展点

### 1. 添加新的链类型

在 `ChainService` 中添加新方法：

```javascript
createCustomChain() {
  const promptTemplate = PromptTemplate.fromTemplate(`
    自定义提示模板
    {input}
  `);
  
  return RunnableSequence.from([
    promptTemplate,
    this.llm,
    new StringOutputParser(),
  ]);
}
```

### 2. 更换向量数据库

修改 `VectorStoreService`，使用其他向量数据库：

```javascript
import { PineconeStore } from '@langchain/pinecone';

// 替换 MemoryVectorStore
this.vectorStore = await PineconeStore.fromDocuments(
  documents,
  this.embeddings,
  { pineconeIndex: index }
);
```

### 3. 添加新的文档加载器

在 `KnowledgeBaseService` 中添加：

```javascript
async loadFromPDF(filePath) {
  // 使用 PDF 加载器
  const loader = new PDFLoader(filePath);
  return await loader.load();
}
```

## 性能考虑

### 1. 向量化优化

- 批量处理文档，减少 API 调用
- 缓存已向量化的文档

### 2. 检索优化

- 使用相似度阈值过滤
- 限制返回文档数量

### 3. LLM 调用优化

- 使用流式输出
- 缓存常见问题的答案
- 控制 temperature 参数

## 安全性

### 1. API 密钥管理

- 使用环境变量存储密钥
- 不在代码中硬编码密钥

### 2. 输入验证

- 验证用户输入
- 防止注入攻击

### 3. 错误处理

- 不暴露敏感错误信息
- 记录错误日志

## 测试策略

### 1. 单元测试

- 测试每个服务的方法
- 使用 mock 对象隔离依赖

### 2. 集成测试

- 测试服务之间的交互
- 测试完整的流程

### 3. 端到端测试

- 测试 API 接口
- 测试用户场景

## 部署建议

### 1. 开发环境

- 使用 `MemoryVectorStore`
- 直接运行 Node.js

### 2. 生产环境

- 使用持久化向量数据库
- 使用进程管理器（PM2）
- 配置反向代理（Nginx）
- 启用 HTTPS
- 设置监控和日志



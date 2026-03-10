/**
 * 链（Chains）服务
 * 实现不同类型的链来处理各种学习场景
 */
import { ChatOpenAI } from '@langchain/openai';
import { PromptTemplate } from '@langchain/core/prompts';
import { RunnableSequence, RunnablePassthrough } from '@langchain/core/runnables';
import { StringOutputParser } from '@langchain/core/output_parsers';
import { formatDocumentsAsString } from 'langchain/util/document';

export class ChainService {
  constructor(apiKey, vectorStore) {
    // 初始化 LLM 模型
    // temperature: 控制输出的随机性（0-1），越高越随机
    // modelName: 使用的模型版本
    this.llm = new ChatOpenAI({
      openAIApiKey: apiKey,
      modelName: 'gpt-3.5-turbo',
      temperature: 0.7, // 适中的创造性，适合学习场景
    });

    this.vectorStore = vectorStore;
  }

  /**
   * 创建检索增强生成（RAG）链
   * RAG = Retrieval-Augmented Generation
   * 结合知识库检索和 LLM 生成，提供更准确的答案
   */
  createRAGChain() {
    // 1. 定义提示模板
    const promptTemplate = PromptTemplate.fromTemplate(`
你是一位专业的英语学习助手，擅长用有趣、易懂的方式教授英语知识。

请基于以下上下文信息回答用户的问题。如果上下文中没有相关信息，请基于你的知识回答，但要说明这是通用知识。

上下文信息：
{context}

用户问题：{question}

请用中文回答，回答要：
1. 准确、清晰
2. 举例说明
3. 适当使用表情符号让回答更生动
4. 如果涉及语法，提供例句

回答：
    `);

    // 2. 创建检索器（从向量存储中检索相关文档）
    const retriever = this.vectorStore.asRetriever({
      k: 4, // 检索最相关的 4 个文档块
      searchType: 'similarity', // 使用相似度搜索
    });

    // 3. 构建链：检索 -> 格式化 -> 生成提示 -> LLM -> 解析输出
    const ragChain = RunnableSequence.from([
      {
        // 第一步：并行执行检索和传递问题
        context: retriever.pipe(formatDocumentsAsString),
        question: new RunnablePassthrough(),
      },
      promptTemplate, // 第二步：填充提示模板
      this.llm, // 第三步：调用 LLM
      new StringOutputParser(), // 第四步：解析输出为字符串
    ]);

    return ragChain;
  }

  /**
   * 创建对话链（带记忆）
   * 用于多轮对话，保持上下文
   */
  createConversationChain(memory) {
    const promptTemplate = PromptTemplate.fromTemplate(`
你是一位友好的英语学习伙伴，名字叫 "English Buddy"。

你的任务是：
1. 用简单、有趣的方式帮助用户学习英语
2. 根据用户的水平调整回答的难度
3. 鼓励用户，给予正面反馈
4. 可以主动提问，引导学习

对话历史：
{history}

当前用户输入：{input}

请用中文回答，语气要友好、鼓励：
    `);

    const conversationChain = RunnableSequence.from([
      {
        history: () => memory.loadMemoryVariables({}).then((vars) => vars.history || ''),
        input: new RunnablePassthrough(),
      },
      promptTemplate,
      this.llm,
      new StringOutputParser(),
    ]);

    return conversationChain;
  }

  /**
   * 创建学习计划生成链
   * 根据用户需求生成个性化学习计划
   */
  createLearningPlanChain() {
    const promptTemplate = PromptTemplate.fromTemplate(`
你是一位经验丰富的英语学习规划师。

用户的学习目标：{goal}
用户当前水平：{level}
可用时间：{timeAvailable}

请生成一个详细、可执行的英语学习计划，包括：
1. 学习目标分解
2. 每日/每周学习安排
3. 推荐的学习资源
4. 学习方法和技巧
5. 进度检查点

请用中文回答，格式清晰，使用列表和分段：
    `);

    const planChain = RunnableSequence.from([
      promptTemplate,
      this.llm,
      new StringOutputParser(),
    ]);

    return planChain;
  }

  /**
   * 创建练习生成链
   * 根据知识点生成练习题
   */
  createExerciseChain() {
    const promptTemplate = PromptTemplate.fromTemplate(`
你是一位英语教师，擅长设计有趣、有效的练习题。

知识点：{topic}
难度级别：{difficulty}

请生成 3-5 道练习题，包括：
1. 选择题或填空题
2. 每道题要有清晰的题目
3. 提供正确答案和详细解释
4. 题目要有趣、实用

格式要求：
- 使用中文出题
- 题目和答案分开显示
- 解释要详细易懂

知识点：{topic}
难度：{difficulty}

练习题：
    `);

    const exerciseChain = RunnableSequence.from([
      promptTemplate,
      this.llm,
      new StringOutputParser(),
    ]);

    return exerciseChain;
  }

  /**
   * 创建知识点总结链
   * 从检索到的文档中总结关键知识点
   */
  createSummaryChain() {
    const retriever = this.vectorStore.asRetriever({ k: 6 });

    const promptTemplate = PromptTemplate.fromTemplate(`
请总结以下英语学习材料中的关键知识点。

学习材料：
{context}

请用中文总结，包括：
1. 核心概念
2. 重要规则或要点
3. 实用例句
4. 学习建议

总结：
    `);

    const summaryChain = RunnableSequence.from([
      {
        context: retriever.pipe(formatDocumentsAsString),
        question: new RunnablePassthrough(),
      },
      promptTemplate,
      this.llm,
      new StringOutputParser(),
    ]);

    return summaryChain;
  }

  /**
   * 直接调用 LLM（不检索知识库）
   * 用于通用对话或不需要知识库的场景
   */
  createDirectChain() {
    const promptTemplate = PromptTemplate.fromTemplate(`
你是一位友好的英语学习助手。

用户问题：{question}

请用中文回答，要准确、易懂、有趣：
    `);

    const directChain = RunnableSequence.from([
      promptTemplate,
      this.llm,
      new StringOutputParser(),
    ]);

    return directChain;
  }
}



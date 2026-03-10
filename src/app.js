/**
 * 英语学习 AI 应用主类
 * 整合知识库、向量存储、链等组件
 */
import { KnowledgeBaseService } from './services/knowledgeBase.js';
import { VectorStoreService } from './services/vectorStore.js';
import { ChainService } from './services/chains.js';
import { MemoryService } from './services/memory.js';
import { config } from './config/index.js';

export class EnglishLearningApp {
  constructor() {
    this.knowledgeBase = new KnowledgeBaseService();
    this.vectorStore = null;
    this.vectorStoreService = null;
    this.chainService = null;
    this.memoryService = new MemoryService();
    this.initialized = false;
  }

  /**
   * 初始化应用
   * 1. 加载知识库
   * 2. 创建向量存储
   * 3. 初始化链服务
   */
  async initialize() {
    if (this.initialized) {
      console.log('应用已初始化');
      return;
    }

    try {
      console.log('🚀 开始初始化英语学习 AI 应用...');

      // 1. 加载知识库文档
      console.log('📚 加载知识库...');
      const documents = await this.knowledgeBase.initializeKnowledgeBase();
      console.log(`✅ 已加载 ${documents.length} 个文档块`);

      // 2. 分割文档（如果还没有分割）
      const splitDocs = await this.knowledgeBase.splitDocuments(documents);
      console.log(`✅ 文档已分割为 ${splitDocs.length} 块`);

      // 3. 创建向量存储
      console.log('🔍 创建向量存储...');
      this.vectorStoreService = new VectorStoreService(config.openai.apiKey);
      this.vectorStore = await this.vectorStoreService.createVectorStore(splitDocs);
      console.log('✅ 向量存储创建完成');

      // 4. 初始化链服务
      console.log('🔗 初始化链服务...');
      this.chainService = new ChainService(
        config.openai.apiKey,
        this.vectorStore
      );
      console.log('✅ 链服务初始化完成');

      this.initialized = true;
      console.log('🎉 应用初始化完成！');
    } catch (error) {
      console.error('❌ 初始化失败:', error);
      throw error;
    }
  }

  /**
   * 使用 RAG 链回答问题
   * @param {string} question - 用户问题
   * @returns {Promise<string>}
   */
  async askQuestion(question) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const ragChain = this.chainService.createRAGChain();
      const answer = await ragChain.invoke(question);
      return answer;
    } catch (error) {
      console.error('回答问题失败:', error);
      throw error;
    }
  }

  /**
   * 生成学习计划
   * @param {object} params - 学习参数
   * @returns {Promise<string>}
   */
  async generateLearningPlan(params) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const planChain = this.chainService.createLearningPlanChain();
      const plan = await planChain.invoke({
        goal: params.goal || '提高英语水平',
        level: params.level || '初级',
        timeAvailable: params.timeAvailable || '每天1小时',
      });
      return plan;
    } catch (error) {
      console.error('生成学习计划失败:', error);
      throw error;
    }
  }

  /**
   * 生成练习题
   * @param {object} params - 练习参数
   * @returns {Promise<string>}
   */
  async generateExercise(params) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const exerciseChain = this.chainService.createExerciseChain();
      const exercise = await exerciseChain.invoke({
        topic: params.topic || '基础语法',
        difficulty: params.difficulty || '初级',
      });
      return exercise;
    } catch (error) {
      console.error('生成练习题失败:', error);
      throw error;
    }
  }

  /**
   * 总结知识点
   * @param {string} topic - 主题
   * @returns {Promise<string>}
   */
  async summarizeTopic(topic) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const summaryChain = this.chainService.createSummaryChain();
      const summary = await summaryChain.invoke(topic);
      return summary;
    } catch (error) {
      console.error('总结知识点失败:', error);
      throw error;
    }
  }

  /**
   * 对话（带记忆）
   * @param {string} input - 用户输入
   * @returns {Promise<string>}
   */
  async chat(input) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const memory = this.memoryService.getMemory();
      const conversationChain = this.chainService.createConversationChain(memory);
      const response = await conversationChain.invoke(input);
      
      // 保存对话到记忆
      await this.memoryService.saveConversation(input, response);
      
      return response;
    } catch (error) {
      console.error('对话失败:', error);
      throw error;
    }
  }

  /**
   * 清除对话记忆
   */
  async clearMemory() {
    await this.memoryService.clearMemory();
  }

  /**
   * 添加新知识到知识库
   * @param {string} content - 内容
   * @param {object} metadata - 元数据
   */
  async addKnowledge(content, metadata = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    try {
      const document = this.knowledgeBase.createDocument(content, metadata);
      const splitDocs = await this.knowledgeBase.splitDocuments([document]);
      await this.vectorStoreService.addDocuments(splitDocs);
      console.log('✅ 新知识已添加到知识库');
    } catch (error) {
      console.error('添加知识失败:', error);
      throw error;
    }
  }

  /**
   * 搜索相关知识
   * @param {string} query - 查询
   * @param {number} k - 返回数量
   * @returns {Promise<Document[]>}
   */
  async searchKnowledge(query, k = 4) {
    if (!this.initialized) {
      await this.initialize();
    }

    return await this.vectorStoreService.similaritySearch(query, k);
  }
}



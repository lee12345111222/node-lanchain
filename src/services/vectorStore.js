/**
 * 向量数据库服务
 * 负责文档的向量化存储和相似度检索
 */
import { OpenAIEmbeddings } from '@langchain/openai';
import { MemoryVectorStore } from 'langchain/vectorstores/memory';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class VectorStoreService {
  constructor(apiKey) {
    // 嵌入模型：将文本转换为向量
    // 使用 OpenAI 的 text-embedding-ada-002 模型
    this.embeddings = new OpenAIEmbeddings({
      openAIApiKey: apiKey,
      modelName: 'text-embedding-ada-002',
    });
    this.vectorStore = null;
    this.storePath = path.join(__dirname, '../../.vectorstore');
  }

  /**
   * 从文档创建向量存储
   * @param {Document[]} documents - 文档数组
   * @returns {Promise<MemoryVectorStore>}
   */
  async createVectorStore(documents) {
    try {
      console.log('开始创建向量存储...');
      // 将文档转换为向量并存储
      // 这个过程会调用 OpenAI API 为每个文档块生成嵌入向量
      this.vectorStore = await MemoryVectorStore.fromDocuments(
        documents,
        this.embeddings
      );
      console.log(`向量存储创建成功，包含 ${documents.length} 个文档块`);
      return this.vectorStore;
    } catch (error) {
      console.error('创建向量存储失败:', error);
      throw error;
    }
  }

  /**
   * 添加文档到向量存储
   * @param {Document[]} documents - 新文档
   * @returns {Promise<void>}
   */
  async addDocuments(documents) {
    if (!this.vectorStore) {
      throw new Error('向量存储未初始化，请先调用 createVectorStore');
    }
    await this.vectorStore.addDocuments(documents);
    console.log(`已添加 ${documents.length} 个文档到向量存储`);
  }

  /**
   * 相似度搜索
   * @param {string} query - 查询文本
   * @param {number} k - 返回最相似的 k 个文档
   * @returns {Promise<Document[]>}
   */
  async similaritySearch(query, k = 4) {
    if (!this.vectorStore) {
      throw new Error('向量存储未初始化');
    }
    try {
      // 使用余弦相似度查找最相关的文档块
      const results = await this.vectorStore.similaritySearch(query, k);
      return results;
    } catch (error) {
      console.error('相似度搜索失败:', error);
      throw error;
    }
  }

  /**
   * 带分数的相似度搜索（用于调试和优化）
   * @param {string} query - 查询文本
   * @param {number} k - 返回最相似的 k 个文档
   * @returns {Promise<Array<{doc: Document, score: number}>>}
   */
  async similaritySearchWithScore(query, k = 4) {
    if (!this.vectorStore) {
      throw new Error('向量存储未初始化');
    }
    try {
      const results = await this.vectorStore.similaritySearchWithScore(query, k);
      return results.map(([doc, score]) => ({ doc, score }));
    } catch (error) {
      console.error('相似度搜索失败:', error);
      throw error;
    }
  }

  /**
   * 获取向量存储实例
   * @returns {MemoryVectorStore|null}
   */
  getVectorStore() {
    return this.vectorStore;
  }

  /**
   * 保存向量存储到文件（可选，用于持久化）
   * 注意：MemoryVectorStore 是内存存储，这里只是示例
   * 生产环境建议使用 Pinecone、Weaviate 等持久化向量数据库
   */
  async saveToFile() {
    // MemoryVectorStore 不支持直接保存
    // 这里只是占位，实际应该使用支持持久化的向量数据库
    console.log('MemoryVectorStore 不支持持久化，建议使用外部向量数据库');
  }
}



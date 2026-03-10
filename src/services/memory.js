/**
 * 记忆管理服务
 * 用于在多轮对话中保持上下文
 */
import { BufferMemory } from 'langchain/memory';
import { ChatMessageHistory } from 'langchain/memory';

export class MemoryService {
  constructor() {
    // 使用 BufferMemory 存储对话历史
    // returnMessages: true 表示返回消息对象而不是字符串
    // memoryKey: 存储历史记录的键名
    this.memory = new BufferMemory({
      returnMessages: true,
      memoryKey: 'history',
      inputKey: 'input',
      outputKey: 'output',
    });
  }

  /**
   * 获取记忆实例
   * @returns {BufferMemory}
   */
  getMemory() {
    return this.memory;
  }

  /**
   * 保存对话到记忆
   * @param {string} input - 用户输入
   * @param {string} output - AI 输出
   * @returns {Promise<void>}
   */
  async saveConversation(input, output) {
    await this.memory.saveContext({ input }, { output });
  }

  /**
   * 清除记忆
   * @returns {Promise<void>}
   */
  async clearMemory() {
    await this.memory.clear();
  }

  /**
   * 获取记忆变量
   * @returns {Promise<object>}
   */
  async getMemoryVariables() {
    return await this.memory.loadMemoryVariables({});
  }

  /**
   * 创建新的记忆实例（用于多用户场景）
   * @returns {BufferMemory}
   */
  createNewMemory() {
    return new BufferMemory({
      returnMessages: true,
      memoryKey: 'history',
      inputKey: 'input',
      outputKey: 'output',
    });
  }
}



/**
 * 知识库管理服务
 * 负责文档加载、文本分割和向量化准备
 */
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { Document } from '@langchain/core/documents';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class KnowledgeBaseService {
  constructor() {
    // 文本分割器：将长文本分割成适合向量化的块
    // chunkSize: 每个块的最大字符数
    // chunkOverlap: 块之间的重叠字符数（保持上下文连贯性）
    this.textSplitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000, // 每个文档块约1000字符
      chunkOverlap: 200, // 块之间重叠200字符，保持上下文
      separators: ['\n\n', '\n', '。', '.', ' ', ''], // 按优先级分割
    });
  }

  /**
   * 从文件加载文档
   * @param {string} filePath - 文件路径
   * @returns {Promise<Document[]>}
   */
  async loadDocumentFromFile(filePath) {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const metadata = {
        source: path.basename(filePath),
        type: path.extname(filePath),
        loadedAt: new Date().toISOString(),
      };

      return [new Document({ pageContent: content, metadata })];
    } catch (error) {
      console.error(`加载文档失败: ${filePath}`, error);
      throw error;
    }
  }

  /**
   * 从目录加载所有文档
   * @param {string} dirPath - 目录路径
   * @returns {Promise<Document[]>}
   */
  async loadDocumentsFromDirectory(dirPath) {
    try {
      const files = await fs.readdir(dirPath);
      const textFiles = files.filter(
        (file) => file.endsWith('.txt') || file.endsWith('.md')
      );

      const documents = [];
      for (const file of textFiles) {
        const filePath = path.join(dirPath, file);
        const docs = await this.loadDocumentFromFile(filePath);
        documents.push(...docs);
      }

      return documents;
    } catch (error) {
      console.error(`加载目录失败: ${dirPath}`, error);
      return [];
    }
  }

  /**
   * 分割文档为小块
   * @param {Document[]} documents - 原始文档
   * @returns {Promise<Document[]>}
   */
  async splitDocuments(documents) {
    try {
      const splitDocs = await this.textSplitter.splitDocuments(documents);
      console.log(`文档分割完成: ${documents.length} -> ${splitDocs.length} 块`);
      return splitDocs;
    } catch (error) {
      console.error('文档分割失败:', error);
      throw error;
    }
  }

  /**
   * 创建文档（用于动态添加知识）
   * @param {string} content - 内容
   * @param {object} metadata - 元数据
   * @returns {Document}
   */
  createDocument(content, metadata = {}) {
    return new Document({
      pageContent: content,
      metadata: {
        ...metadata,
        createdAt: new Date().toISOString(),
      },
    });
  }

  /**
   * 初始化知识库
   * @returns {Promise<Document[]>}
   */
  async initializeKnowledgeBase() {
    const kbPath = path.join(__dirname, '../../knowledge-base');
    try {
      await fs.access(kbPath);
      const documents = await this.loadDocumentsFromDirectory(kbPath);
      if (documents.length === 0) {
        console.warn('知识库目录为空，将使用默认示例');
        return this.getDefaultDocuments();
      }
      return await this.splitDocuments(documents);
    } catch (error) {
      console.warn('知识库目录不存在，使用默认文档');
      return this.getDefaultDocuments();
    }
  }

  /**
   * 获取默认示例文档
   * @returns {Document[]}
   */
  getDefaultDocuments() {
    const defaultContent = [
      {
        content: `英语语法基础：现在时态
现在时态（Present Tense）用于描述当前发生的动作或状态。
1. 一般现在时（Simple Present）：表示习惯性动作或客观事实
   例如：I study English every day. (我每天学英语)
   
2. 现在进行时（Present Continuous）：表示正在进行的动作
   例如：I am learning English now. (我正在学英语)
   
3. 现在完成时（Present Perfect）：表示过去发生但对现在有影响的动作
   例如：I have learned English for 3 years. (我已经学了3年英语)`,
        metadata: { source: 'grammar_basics.txt', topic: 'grammar' },
      },
      {
        content: `常用英语词汇：日常交流
问候语：
- Hello / Hi (你好)
- Good morning (早上好)
- Good afternoon (下午好)
- Good evening (晚上好)
- How are you? (你好吗？)
- Nice to meet you (很高兴见到你)

告别语：
- Goodbye / Bye (再见)
- See you later (稍后见)
- Have a nice day (祝你有美好的一天)`,
        metadata: { source: 'daily_vocabulary.txt', topic: 'vocabulary' },
      },
      {
        content: `英语学习技巧
1. 沉浸式学习：尽量用英语思考，而不是翻译
2. 多听多说：每天至少练习30分钟口语
3. 阅读原版材料：从简单的故事书开始
4. 写日记：用英语记录每天的生活
5. 找语伴：与母语者或学习者交流
6. 使用记忆法：联想、图像、故事等方法帮助记忆`,
        metadata: { source: 'learning_tips.txt', topic: 'tips' },
      },
    ];

    return defaultContent.map((item) =>
      this.createDocument(item.content, item.metadata)
    );
  }
}



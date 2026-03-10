/**
 * 测试脚本
 * 用于测试应用的核心功能
 */
import { EnglishLearningApp } from '../app.js';
import { config } from '../config/index.js';

async function test() {
  console.log('🧪 开始测试...\n');

  const app = new EnglishLearningApp();

  try {
    // 1. 初始化
    console.log('1️⃣ 测试初始化...');
    await app.initialize();
    console.log('✅ 初始化成功\n');

    // 2. 测试提问
    console.log('2️⃣ 测试提问功能...');
    const answer = await app.askQuestion('什么是现在完成时？');
    console.log('问题：什么是现在完成时？');
    console.log('回答：', answer.substring(0, 200) + '...\n');

    // 3. 测试搜索
    console.log('3️⃣ 测试知识库搜索...');
    const searchResults = await app.searchKnowledge('现在完成时', 2);
    console.log(`找到 ${searchResults.length} 个相关文档\n`);

    // 4. 测试对话
    console.log('4️⃣ 测试对话功能...');
    const response1 = await app.chat('我想提高英语口语');
    console.log('用户：我想提高英语口语');
    console.log('助手：', response1.substring(0, 150) + '...\n');

    const response2 = await app.chat('有什么具体的方法吗？');
    console.log('用户：有什么具体的方法吗？');
    console.log('助手：', response2.substring(0, 150) + '...\n');

    // 5. 测试学习计划
    console.log('5️⃣ 测试学习计划生成...');
    const plan = await app.generateLearningPlan({
      goal: '提高英语口语',
      level: '中级',
      timeAvailable: '每天1小时',
    });
    console.log('学习计划：', plan.substring(0, 200) + '...\n');

    console.log('✅ 所有测试通过！');
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
    if (error.message.includes('API key')) {
      console.error('\n💡 提示：请确保已设置 OPENAI_API_KEY 环境变量');
    }
    process.exit(1);
  }
}

test();



/**
 * 使用示例
 * 展示如何使用 EnglishLearningApp
 */

import { EnglishLearningApp } from '../src/app.js';

async function examples() {
  const app = new EnglishLearningApp();

  try {
    // 初始化应用
    console.log('初始化应用...\n');
    await app.initialize();

    // 示例 1: 提问
    console.log('='.repeat(50));
    console.log('示例 1: 使用 RAG 链提问');
    console.log('='.repeat(50));
    const answer = await app.askQuestion('现在完成时和一般过去时有什么区别？');
    console.log('问题：现在完成时和一般过去时有什么区别？');
    console.log('回答：', answer);
    console.log('\n');

    // 示例 2: 多轮对话
    console.log('='.repeat(50));
    console.log('示例 2: 多轮对话（带记忆）');
    console.log('='.repeat(50));
    const response1 = await app.chat('我想提高英语听力');
    console.log('用户：我想提高英语听力');
    console.log('助手：', response1);
    console.log('\n');

    const response2 = await app.chat('有什么推荐的练习方法吗？');
    console.log('用户：有什么推荐的练习方法吗？');
    console.log('助手：', response2);
    console.log('\n');

    // 示例 3: 生成学习计划
    console.log('='.repeat(50));
    console.log('示例 3: 生成学习计划');
    console.log('='.repeat(50));
    const plan = await app.generateLearningPlan({
      goal: '准备雅思考试',
      level: '中级',
      timeAvailable: '每天2小时',
    });
    console.log(plan);
    console.log('\n');

    // 示例 4: 生成练习题
    console.log('='.repeat(50));
    console.log('示例 4: 生成练习题');
    console.log('='.repeat(50));
    const exercise = await app.generateExercise({
      topic: '现在完成时',
      difficulty: '中级',
    });
    console.log(exercise);
    console.log('\n');

    // 示例 5: 总结知识点
    console.log('='.repeat(50));
    console.log('示例 5: 总结知识点');
    console.log('='.repeat(50));
    const summary = await app.summarizeTopic('英语时态');
    console.log(summary);
    console.log('\n');

    // 示例 6: 搜索知识库
    console.log('='.repeat(50));
    console.log('示例 6: 搜索知识库');
    console.log('='.repeat(50));
    const results = await app.searchKnowledge('现在完成时', 3);
    console.log(`找到 ${results.length} 个相关文档：\n`);
    results.forEach((doc, index) => {
      console.log(`文档 ${index + 1}:`);
      console.log(`来源: ${doc.metadata.source}`);
      console.log(`内容: ${doc.pageContent.substring(0, 100)}...`);
      console.log('\n');
    });

    // 示例 7: 添加新知识
    console.log('='.repeat(50));
    console.log('示例 7: 添加新知识');
    console.log('='.repeat(50));
    await app.addKnowledge(
      '英语中的情态动词包括：can, could, may, might, must, shall, should, will, would。它们用于表达可能性、必要性、能力等。',
      { topic: 'grammar', level: '初级' }
    );
    console.log('✅ 新知识已添加\n');

    // 示例 8: 清除记忆
    console.log('='.repeat(50));
    console.log('示例 8: 清除对话记忆');
    console.log('='.repeat(50));
    await app.clearMemory();
    console.log('✅ 记忆已清除\n');

  } catch (error) {
    console.error('❌ 错误:', error.message);
    if (error.message.includes('API key')) {
      console.error('\n💡 提示：请确保已设置 OPENAI_API_KEY 环境变量');
    }
  }
}

// 运行示例
examples();



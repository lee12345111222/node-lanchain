/**
 * API 路由
 * 提供 HTTP 接口
 */
import express from 'express';

export function createApiRoutes(app) {
  const router = express.Router();

  // 健康检查
  router.get('/health', (req, res) => {
    res.json({ status: 'ok', message: '英语学习 AI 应用运行中' });
  });

  // 提问接口（使用 RAG）
  router.post('/ask', async (req, res) => {
    try {
      const { question } = req.body;
      if (!question) {
        return res.status(400).json({ error: '请提供问题' });
      }

      const answer = await app.askQuestion(question);
      res.json({ question, answer });
    } catch (error) {
      console.error('提问失败:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 对话接口（带记忆）
  router.post('/chat', async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ error: '请提供消息' });
      }

      const response = await app.chat(message);
      res.json({ message, response });
    } catch (error) {
      console.error('对话失败:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 生成学习计划
  router.post('/plan', async (req, res) => {
    try {
      const { goal, level, timeAvailable } = req.body;
      const plan = await app.generateLearningPlan({
        goal,
        level,
        timeAvailable,
      });
      res.json({ plan });
    } catch (error) {
      console.error('生成学习计划失败:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 生成练习题
  router.post('/exercise', async (req, res) => {
    try {
      const { topic, difficulty } = req.body;
      const exercise = await app.generateExercise({ topic, difficulty });
      res.json({ exercise });
    } catch (error) {
      console.error('生成练习题失败:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 总结知识点
  router.post('/summarize', async (req, res) => {
    try {
      const { topic } = req.body;
      if (!topic) {
        return res.status(400).json({ error: '请提供主题' });
      }

      const summary = await app.summarizeTopic(topic);
      res.json({ topic, summary });
    } catch (error) {
      console.error('总结失败:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 搜索知识库
  router.post('/search', async (req, res) => {
    try {
      const { query, k = 4 } = req.body;
      if (!query) {
        return res.status(400).json({ error: '请提供查询' });
      }

      const results = await app.searchKnowledge(query, k);
      res.json({
        query,
        results: results.map((doc) => ({
          content: doc.pageContent,
          metadata: doc.metadata,
        })),
      });
    } catch (error) {
      console.error('搜索失败:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 添加知识
  router.post('/knowledge', async (req, res) => {
    try {
      const { content, metadata } = req.body;
      if (!content) {
        return res.status(400).json({ error: '请提供内容' });
      }

      await app.addKnowledge(content, metadata || {});
      res.json({ message: '知识已添加' });
    } catch (error) {
      console.error('添加知识失败:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // 清除记忆
  router.post('/memory/clear', async (req, res) => {
    try {
      await app.clearMemory();
      res.json({ message: '记忆已清除' });
    } catch (error) {
      console.error('清除记忆失败:', error);
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}



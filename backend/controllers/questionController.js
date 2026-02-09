const { Question, Option } = require('../models');

// 获取题目列表
const getQuestions = async (req, res) => {
  try {
    const { type, page = 1, pageSize = 10 } = req.query;
    
    const where = {};
    if (type) {
      where.type = type;
    }
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await Question.findAndCountAll({
      where,
      include: [{ model: Option, as: 'options' }],
      offset,
      limit
    });
    
    res.json({ items: rows, total: count });
  } catch (error) {
    console.error('获取题目列表失败:', error);
    res.status(500).json({ message: '获取题目列表失败' });
  }
};

// 获取题目详情
const getQuestionById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const question = await Question.findByPk(id, {
      include: [{ model: Option, as: 'options' }]
    });
    
    if (!question) {
      return res.status(404).json({ message: '题目不存在' });
    }
    
    res.json(question);
  } catch (error) {
    console.error('获取题目详情失败:', error);
    res.status(500).json({ message: '获取题目详情失败' });
  }
};

// 创建题目
const createQuestion = async (req, res) => {
  try {
    const { type, content, correctAnswer, score, options } = req.body;
    
    // 创建题目
    const question = await Question.create({
      type,
      content,
      correctAnswer,
      score
    });
    
    // 创建选项
    if (options && options.length > 0) {
      for (const option of options) {
        await Option.create({
          questionId: question.id,
          content: option.content
        });
      }
    }
    
    // 获取完整的题目信息（包括选项）
    const fullQuestion = await Question.findByPk(question.id, {
      include: [{ model: Option, as: 'options' }]
    });
    
    res.status(201).json(fullQuestion);
  } catch (error) {
    console.error('创建题目失败:', error);
    res.status(500).json({ message: '创建题目失败' });
  }
};

// 更新题目
const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, content, correctAnswer, score, options } = req.body;
    
    // 查找题目
    const question = await Question.findByPk(id);
    if (!question) {
      return res.status(404).json({ message: '题目不存在' });
    }
    
    // 更新题目
    await question.update({
      type,
      content,
      correctAnswer,
      score
    });
    
    // 删除原有选项
    await Option.destroy({ where: { questionId: id } });
    
    // 创建新选项
    if (options && options.length > 0) {
      for (const option of options) {
        await Option.create({
          questionId: question.id,
          content: option.content
        });
      }
    }
    
    // 获取完整的题目信息（包括选项）
    const fullQuestion = await Question.findByPk(question.id, {
      include: [{ model: Option, as: 'options' }]
    });
    
    res.json(fullQuestion);
  } catch (error) {
    console.error('更新题目失败:', error);
    res.status(500).json({ message: '更新题目失败' });
  }
};

// 删除题目
const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 查找题目
    const question = await Question.findByPk(id);
    if (!question) {
      return res.status(404).json({ message: '题目不存在' });
    }
    
    // 删除题目（选项会通过级联删除）
    await question.destroy();
    
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除题目失败:', error);
    res.status(500).json({ message: '删除题目失败' });
  }
};

// 批量导入题目
const batchImport = async (req, res) => {
  try {
    const { questions } = req.body;
    
    if (!questions || !Array.isArray(questions)) {
      return res.status(400).json({ message: '请提供有效的题目数据' });
    }
    
    const importedQuestions = [];
    
    for (const q of questions) {
      const question = await Question.create({
        type: q.type,
        content: q.content,
        correctAnswer: q.correctAnswer,
        score: q.score
      });
      
      if (q.options && q.options.length > 0) {
        for (const option of q.options) {
          await Option.create({
            questionId: question.id,
            content: option.content
          });
        }
      }
      
      importedQuestions.push(question);
    }
    
    res.json({ message: '导入成功', count: importedQuestions.length });
  } catch (error) {
    console.error('批量导入题目失败:', error);
    res.status(500).json({ message: '批量导入题目失败' });
  }
};

// 批量导出题目
const batchExport = async (req, res) => {
  try {
    const { type } = req.query;
    
    const where = {};
    if (type) {
      where.type = type;
    }
    
    const questions = await Question.findAll({
      where,
      include: [{ model: Option, as: 'options' }]
    });
    
    res.json(questions);
  } catch (error) {
    console.error('批量导出题目失败:', error);
    res.status(500).json({ message: '批量导出题目失败' });
  }
};

module.exports = {
  getQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  batchImport,
  batchExport
};
const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const auth = require('../middleware/auth');

// 获取题目列表
router.get('/', auth, questionController.getQuestions);

// 获取题目详情
router.get('/:id', auth, questionController.getQuestionById);

// 创建题目
router.post('/', auth, questionController.createQuestion);

// 更新题目
router.put('/:id', auth, questionController.updateQuestion);

// 删除题目
router.delete('/:id', auth, questionController.deleteQuestion);

// 批量导入题目
router.post('/batch-import', auth, questionController.batchImport);

// 批量导出题目
router.get('/batch-export', auth, questionController.batchExport);

module.exports = router;
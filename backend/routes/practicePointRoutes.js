const express = require('express');
const router = express.Router();
const practicePointController = require('../controllers/practicePointController');
const auth = require('../middleware/auth');

// 获取练习点列表
router.get('/', auth, practicePointController.getPracticePoints);

// 获取练习点详情
router.get('/:id', auth, practicePointController.getPracticePointById);

// 创建练习点
router.post('/', auth, practicePointController.createPracticePoint);

// 更新练习点
router.put('/:id', auth, practicePointController.updatePracticePoint);

// 删除练习点
router.delete('/:id', auth, practicePointController.deletePracticePoint);

module.exports = router;
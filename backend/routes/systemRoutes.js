const express = require('express');
const router = express.Router();
const systemController = require('../controllers/systemController');
const auth = require('../middleware/auth');

// 系统配置路由
router.get('/configs', auth, systemController.getSystemConfigs);
router.put('/configs', auth, systemController.updateSystemConfig);

// 操作日志路由
router.get('/logs', auth, systemController.getOperationLogs);

module.exports = router;
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');

// 登录
router.post('/login', authController.login);

// 登出
router.post('/logout', auth, authController.logout);

// 获取当前用户信息
router.get('/me', auth, authController.getCurrentUser);

module.exports = router;
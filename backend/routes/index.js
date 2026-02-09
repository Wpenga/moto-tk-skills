const express = require('express');
const router = express.Router();

// 导入各个路由模块
const authRoutes = require('./authRoutes');
const questionRoutes = require('./questionRoutes');
const practicePointRoutes = require('./practicePointRoutes');
const drivingSchoolRoutes = require('./drivingSchoolRoutes');
const videoRoutes = require('./videoRoutes');
const systemRoutes = require('./systemRoutes');

// 注册路由
router.use('/auth', authRoutes);
router.use('/questions', questionRoutes);
router.use('/practice-points', practicePointRoutes);
router.use('/driving-schools', drivingSchoolRoutes);
router.use('/videos', videoRoutes);
router.use('/system', systemRoutes);

module.exports = router;
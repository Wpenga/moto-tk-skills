const express = require('express');
const router = express.Router();
const drivingSchoolController = require('../controllers/drivingSchoolController');
const auth = require('../middleware/auth');

// 获取驾校列表
router.get('/', auth, drivingSchoolController.getDrivingSchools);

// 获取驾校详情
router.get('/:id', auth, drivingSchoolController.getDrivingSchoolById);

// 创建驾校
router.post('/', auth, drivingSchoolController.createDrivingSchool);

// 更新驾校
router.put('/:id', auth, drivingSchoolController.updateDrivingSchool);

// 删除驾校
router.delete('/:id', auth, drivingSchoolController.deleteDrivingSchool);

module.exports = router;
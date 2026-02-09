const { DrivingSchool } = require('../models');

// 获取驾校列表
const getDrivingSchools = async (req, res) => {
  try {
    const { practicePointId } = req.query;
    
    const where = {};
    if (practicePointId) {
      where.practicePointId = practicePointId;
    }
    
    const drivingSchools = await DrivingSchool.findAll({ where });
    
    res.json(drivingSchools);
  } catch (error) {
    console.error('获取驾校列表失败:', error);
    res.status(500).json({ message: '获取驾校列表失败' });
  }
};

// 获取驾校详情
const getDrivingSchoolById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const drivingSchool = await DrivingSchool.findByPk(id);
    
    if (!drivingSchool) {
      return res.status(404).json({ message: '驾校不存在' });
    }
    
    res.json(drivingSchool);
  } catch (error) {
    console.error('获取驾校详情失败:', error);
    res.status(500).json({ message: '获取驾校详情失败' });
  }
};

// 创建驾校
const createDrivingSchool = async (req, res) => {
  try {
    const { name, address, phone, practicePointId, description } = req.body;
    
    const drivingSchool = await DrivingSchool.create({
      name,
      address,
      phone,
      practicePointId,
      description
    });
    
    res.status(201).json(drivingSchool);
  } catch (error) {
    console.error('创建驾校失败:', error);
    res.status(500).json({ message: '创建驾校失败' });
  }
};

// 更新驾校
const updateDrivingSchool = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, phone, practicePointId, description } = req.body;
    
    const drivingSchool = await DrivingSchool.findByPk(id);
    
    if (!drivingSchool) {
      return res.status(404).json({ message: '驾校不存在' });
    }
    
    await drivingSchool.update({
      name,
      address,
      phone,
      practicePointId,
      description
    });
    
    res.json(drivingSchool);
  } catch (error) {
    console.error('更新驾校失败:', error);
    res.status(500).json({ message: '更新驾校失败' });
  }
};

// 删除驾校
const deleteDrivingSchool = async (req, res) => {
  try {
    const { id } = req.params;
    
    const drivingSchool = await DrivingSchool.findByPk(id);
    
    if (!drivingSchool) {
      return res.status(404).json({ message: '驾校不存在' });
    }
    
    await drivingSchool.destroy();
    
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除驾校失败:', error);
    res.status(500).json({ message: '删除驾校失败' });
  }
};

module.exports = {
  getDrivingSchools,
  getDrivingSchoolById,
  createDrivingSchool,
  updateDrivingSchool,
  deleteDrivingSchool
};
const { PracticePoint } = require('../models');
const { Op } = require('sequelize');

// 获取练习点列表
const getPracticePoints = async (req, res) => {
  try {
    const { name, page = 1, pageSize = 10 } = req.query;
    
    const where = {};
    if (name) {
      where.name = { [Op.like]: `%${name}%` };
    }
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await PracticePoint.findAndCountAll({
      where,
      offset,
      limit
    });
    
    res.json({ items: rows, total: count });
  } catch (error) {
    console.error('获取练习点列表失败:', error);
    res.status(500).json({ message: '获取练习点列表失败' });
  }
};

// 获取练习点详情
const getPracticePointById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const practicePoint = await PracticePoint.findByPk(id);
    
    if (!practicePoint) {
      return res.status(404).json({ message: '练习点不存在' });
    }
    
    res.json(practicePoint);
  } catch (error) {
    console.error('获取练习点详情失败:', error);
    res.status(500).json({ message: '获取练习点详情失败' });
  }
};

// 创建练习点
const createPracticePoint = async (req, res) => {
  try {
    const { name, address, phone, description } = req.body;
    
    const practicePoint = await PracticePoint.create({
      name,
      address,
      phone,
      description
    });
    
    res.status(201).json(practicePoint);
  } catch (error) {
    console.error('创建练习点失败:', error);
    res.status(500).json({ message: '创建练习点失败' });
  }
};

// 更新练习点
const updatePracticePoint = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, address, phone, description } = req.body;
    
    const practicePoint = await PracticePoint.findByPk(id);
    
    if (!practicePoint) {
      return res.status(404).json({ message: '练习点不存在' });
    }
    
    await practicePoint.update({
      name,
      address,
      phone,
      description
    });
    
    res.json(practicePoint);
  } catch (error) {
    console.error('更新练习点失败:', error);
    res.status(500).json({ message: '更新练习点失败' });
  }
};

// 删除练习点
const deletePracticePoint = async (req, res) => {
  try {
    const { id } = req.params;
    
    const practicePoint = await PracticePoint.findByPk(id);
    
    if (!practicePoint) {
      return res.status(404).json({ message: '练习点不存在' });
    }
    
    await practicePoint.destroy();
    
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除练习点失败:', error);
    res.status(500).json({ message: '删除练习点失败' });
  }
};

module.exports = {
  getPracticePoints,
  getPracticePointById,
  createPracticePoint,
  updatePracticePoint,
  deletePracticePoint
};
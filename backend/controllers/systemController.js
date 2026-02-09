const { SystemConfig, OperationLog } = require('../models');

// 获取系统配置
const getSystemConfigs = async (req, res) => {
  try {
    const configs = await SystemConfig.findAll();
    
    // 将配置转换为对象格式
    const configObj = {};
    configs.forEach(config => {
      configObj[config.key] = config.value;
    });
    
    res.json(configObj);
  } catch (error) {
    console.error('获取系统配置失败:', error);
    res.status(500).json({ message: '获取系统配置失败' });
  }
};

// 更新系统配置
const updateSystemConfig = async (req, res) => {
  try {
    const configData = req.body;
    
    // 遍历更新配置
    for (const [key, value] of Object.entries(configData)) {
      const [config, created] = await SystemConfig.findOrCreate({
        where: { key },
        defaults: { value }
      });
      
      if (!created) {
        await config.update({ value });
      }
    }
    
    res.json({ message: '更新成功' });
  } catch (error) {
    console.error('更新系统配置失败:', error);
    res.status(500).json({ message: '更新系统配置失败' });
  }
};

// 获取操作日志
const getOperationLogs = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await OperationLog.findAndCountAll({
      include: [{ model: require('../models').User, as: 'user' }],
      offset,
      limit,
      order: [['createdAt', 'DESC']]
    });
    
    res.json({ items: rows, total: count });
  } catch (error) {
    console.error('获取操作日志失败:', error);
    res.status(500).json({ message: '获取操作日志失败' });
  }
};

module.exports = {
  getSystemConfigs,
  updateSystemConfig,
  getOperationLogs
};
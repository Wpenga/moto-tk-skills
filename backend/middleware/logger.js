const { OperationLog } = require('../models');

// 操作日志中间件
const logger = async (req, res, next) => {
  try {
    // 执行下一个中间件或路由处理函数
    next();
    
    // 记录操作日志
    if (req.user && req.method !== 'GET') {
      await OperationLog.create({
        userId: req.user.id,
        action: `${req.method} ${req.path}`,
        ipAddress: req.ip
      });
    }
  } catch (error) {
    console.error('日志记录失败:', error);
  }
};

module.exports = logger;
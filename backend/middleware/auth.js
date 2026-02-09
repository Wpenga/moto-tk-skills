const jwt = require('jsonwebtoken');
const { User } = require('../models');

// 认证中间件
const auth = async (req, res, next) => {
  try {
    // 从请求头获取令牌
    const token = req.header('Authorization').replace('Bearer ', '');
    
    // 验证令牌
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
    
    // 查找用户
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      throw new Error('用户不存在');
    }
    
    // 将用户信息添加到请求对象
    req.user = user;
    req.token = token;
    
    next();
  } catch (error) {
    res.status(401).json({ message: '认证失败，请重新登录' });
  }
};

module.exports = auth;
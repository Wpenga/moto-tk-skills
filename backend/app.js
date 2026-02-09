const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const sequelize = require('./config/database');
const routes = require('./routes');
const logger = require('./middleware/logger');

// 加载环境变量
dotenv.config();

// 初始化 Express 应用
const app = express();
const port = process.env.PORT || 8080;

// 配置中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 配置静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 使用操作日志中间件
app.use(logger);

// 注册路由
app.use('/api', routes);

// 健康检查路由
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 404 路由
app.use((req, res) => {
  res.status(404).json({ message: '接口不存在' });
});

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({ message: '服务器内部错误' });
});

// 同步数据库模型
const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('数据库模型同步成功');
  } catch (error) {
    console.error('数据库模型同步失败:', error);
    process.exit(1);
  }
};

// 创建默认管理员用户
const createDefaultAdmin = async () => {
  const { User } = require('./models');
  const bcrypt = require('bcrypt');
  
  try {
    const adminCount = await User.count({ where: { username: 'admin' } });
    
    if (adminCount === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        username: 'admin',
        password: hashedPassword,
        role: 'admin'
      });
      console.log('默认管理员用户创建成功');
      console.log('用户名: admin');
      console.log('密码: admin123');
    }
  } catch (error) {
    console.error('创建默认管理员用户失败:', error);
  }
};

// 启动服务器
const startServer = async () => {
  try {
    // 同步数据库模型
    await syncDatabase();
    
    // 创建默认管理员用户
    await createDefaultAdmin();
    
    // 启动服务器
    app.listen(port, () => {
      console.log(`服务器正在运行，端口: ${port}`);
      console.log(`健康检查地址: http://localhost:${port}/health`);
      console.log(`API 基础路径: http://localhost:${port}/api`);
    });
  } catch (error) {
    console.error('启动服务器失败:', error);
    process.exit(1);
  }
};

// 启动服务器
startServer();
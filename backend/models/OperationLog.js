const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const OperationLog = sequelize.define('OperationLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    references: {
      model: User,
      key: 'id'
    },
    onDelete: 'SET NULL'
  },
  action: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  ipAddress: {
    type: DataTypes.STRING(50)
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'operation_logs',
  timestamps: true
});

// 关联关系
User.hasMany(OperationLog, {
  foreignKey: 'userId',
  as: 'operationLogs'
});

OperationLog.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

module.exports = OperationLog;
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const Question = require('./Question');

const Option = sequelize.define('Option', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  questionId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Question,
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  content: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'options',
  timestamps: true
});

// 关联关系
Question.hasMany(Option, {
  foreignKey: 'questionId',
  as: 'options'
});

Option.belongsTo(Question, {
  foreignKey: 'questionId',
  as: 'question'
});

module.exports = Option;
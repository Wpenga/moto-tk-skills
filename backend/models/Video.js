const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const VideoCategory = require('./VideoCategory');

const Video = sequelize.define('Video', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  videoPath: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  categoryId: {
    type: DataTypes.INTEGER,
    references: {
      model: VideoCategory,
      key: 'id'
    },
    onDelete: 'SET NULL'
  },
  isVip: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  createdAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updatedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'videos',
  timestamps: true
});

// 关联关系
VideoCategory.hasMany(Video, {
  foreignKey: 'categoryId',
  as: 'videos'
});

Video.belongsTo(VideoCategory, {
  foreignKey: 'categoryId',
  as: 'category'
});

module.exports = Video;
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const PracticePoint = require('./PracticePoint');

const DrivingSchool = sequelize.define('DrivingSchool', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  address: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  phone: {
    type: DataTypes.STRING(20)
  },
  practicePointId: {
    type: DataTypes.INTEGER,
    references: {
      model: PracticePoint,
      key: 'id'
    },
    onDelete: 'SET NULL'
  },
  description: {
    type: DataTypes.TEXT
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
  tableName: 'driving_schools',
  timestamps: true
});

// 关联关系
PracticePoint.hasMany(DrivingSchool, {
  foreignKey: 'practicePointId',
  as: 'drivingSchools'
});

DrivingSchool.belongsTo(PracticePoint, {
  foreignKey: 'practicePointId',
  as: 'practicePoint'
});

module.exports = DrivingSchool;
const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');
const User = require('./User');

const AcademicRecord = sequelize.define('AcademicRecord', {
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    percentage: {
        type: DataTypes.FLOAT,
        defaultValue: 0
    },
    attendance_total: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    attendance_present: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    marks_avg: {
        type: DataTypes.FLOAT,
        defaultValue: 0
    },
    fees_total: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 95000
    },
    fees_paid: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    fees_pending: {
        type: DataTypes.DECIMAL(10, 2),
        defaultValue: 0
    },
    department: {
        type: DataTypes.STRING,
        allowNull: true
    },
    studentClass: {
        type: DataTypes.STRING,
        allowNull: true
    },
    semester: {
        type: DataTypes.STRING,
        allowNull: true
    },
    risk_level: {
        type: DataTypes.ENUM('High', 'Medium', 'Low', 'Safe'),
        defaultValue: 'Safe'
    },
    risk_score: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    last_attendance_date: {
        type: DataTypes.STRING, // Store as YYYY-MM-DD
        allowNull: true
    }
}, {
    tableName: 'academic_records',
    timestamps: true
});

// Association moved to index.js
// User.hasOne(AcademicRecord, { foreignKey: 'userId', as: 'academic' });
// AcademicRecord.belongsTo(User, { foreignKey: 'userId' });

module.exports = AcademicRecord;

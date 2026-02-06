const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Enrollment = sequelize.define('Enrollment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    studentId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    subjectId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    academicYear: {
        type: DataTypes.STRING,
        allowNull: false // e.g., '2025-2026'
    }
}, {
    tableName: 'enrollments',
    timestamps: true
});

module.exports = Enrollment;

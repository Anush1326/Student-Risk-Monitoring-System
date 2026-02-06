const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Attendance = sequelize.define('Attendance', {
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
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('Present', 'Absent', 'OnDuty', 'Late'),
        defaultValue: 'Present'
    },
    facultyId: {
        type: DataTypes.INTEGER, // Marked by
        allowNull: true
    }
}, {
    tableName: 'attendances',
    timestamps: true
});

module.exports = Attendance;

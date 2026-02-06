const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Assignment = sequelize.define('Assignment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    subjectId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    facultyId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    dueDate: {
        type: DataTypes.DATE,
        allowNull: false
    },
    fileUrl: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'assignments',
    timestamps: true
});

module.exports = Assignment;

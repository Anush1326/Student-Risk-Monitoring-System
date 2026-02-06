const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Mark = sequelize.define('Mark', {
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
    examType: {
        type: DataTypes.STRING, // Internal 1, Assignment 1, Midterm
        allowNull: false
    },
    score: {
        type: DataTypes.FLOAT,
        defaultValue: 0
    },
    totalMax: {
        type: DataTypes.FLOAT,
        defaultValue: 100
    }
}, {
    tableName: 'marks',
    timestamps: true
});

module.exports = Mark;

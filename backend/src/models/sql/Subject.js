const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Subject = sequelize.define('Subject', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    department: {
        type: DataTypes.STRING,
        allowNull: false
    },
    year: {
        type: DataTypes.STRING,
        allowNull: false // e.g., 'Year 1', 'Year 2'
    },
    semester: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    credits: {
        type: DataTypes.INTEGER,
        defaultValue: 3
    }
}, {
    tableName: 'subjects',
    timestamps: true
});

module.exports = Subject;

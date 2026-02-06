const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const Notice = sequelize.define('Notice', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    targetRole: {
        type: DataTypes.ENUM('all', 'student', 'faculty'),
        defaultValue: 'all'
    },
    postedBy: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    attachmentUrl: {
        type: DataTypes.STRING,
        allowNull: true
    }
}, {
    tableName: 'notices',
    timestamps: true
});

module.exports = Notice;

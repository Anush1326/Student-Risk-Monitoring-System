const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const DailyAttendance = sequelize.define('DailyAttendance', {
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    date: {
        type: DataTypes.STRING, // YYYY-MM-DD
        allowNull: false
    },
    periods: {
        type: DataTypes.JSON, // Array of 8 booleans/integers e.g., [1,1,0,1,1,1,1,1]
        allowNull: false,
        defaultValue: []
    }
}, {
    tableName: 'daily_attendance',
    timestamps: true,
    indexes: [
        {
            unique: true,
            fields: ['userId', 'date']
        }
    ]
});

module.exports = DailyAttendance;

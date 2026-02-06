const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');
const User = require('./User'); // Import User for association

const Appointment = sequelize.define('Appointment', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    studentId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: 'users', // Matches table name
            key: 'id'
        }
    },
    counselorId: {
        type: DataTypes.INTEGER,
        allowNull: true, // Can be assigned later
        references: {
            model: 'users',
            key: 'id'
        }
    },
    date: {
        type: DataTypes.DATE,
        allowNull: false
    },
    reason: {
        type: DataTypes.STRING,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('Scheduled', 'Completed', 'Cancelled'),
        defaultValue: 'Scheduled'
    },
    priority: {
        type: DataTypes.ENUM('Low', 'Medium', 'High', 'Critical'),
        defaultValue: 'Low'
    }
}, {
    tableName: 'appointments',
    timestamps: true
});

// Associations
User.hasMany(Appointment, { foreignKey: 'studentId', as: 'appointments' });
Appointment.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
// We could also add association for counselor, but optional

module.exports = Appointment;

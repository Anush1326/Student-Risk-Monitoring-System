const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/db');

const FacultySubject = sequelize.define('FacultySubject', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    facultyId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    subjectId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    section: {
        type: DataTypes.STRING,
        allowNull: false // e.g., 'A', 'B'
    }
}, {
    tableName: 'faculty_subjects',
    timestamps: true
});

module.exports = FacultySubject;

const { Appointment, User, AcademicRecord } = require('../models/sql');
const { Op } = require('sequelize');

const createAppointment = async (req, res) => {
    try {
        const { date, reason, counselorId } = req.body;
        const studentId = req.user.id; // From Auth Middleware

        // ML-Assist Priority Logic
        // Fetch student risk level to determine priority
        const student = await User.findByPk(studentId, {
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        let priority = 'Low';
        const riskLevel = student?.academic?.risk_level || 'Safe';

        if (riskLevel === 'High') priority = 'Critical';
        else if (riskLevel === 'Medium') priority = 'High';

        const appointment = await Appointment.create({
            studentId,
            counselorId: counselorId || null, // Optional, can be assigned by admin
            date,
            reason,
            priority,
            status: 'Scheduled'
        });

        res.json({ message: 'Appointment booked successfully', appointment });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error scheduling appointment' });
    }
};

const getAppointments = async (req, res) => {
    try {
        const { role, id } = req.user;
        let where = {};

        if (role === 'student') {
            where.studentId = id;
        }
        // Admin sees all, Staff logic can be added if they are counselors

        const appointments = await Appointment.findAll({
            where,
            include: [{
                model: User,
                as: 'student',
                attributes: ['name', 'rollNumber']
            }],
            order: [['date', 'ASC']]
        });

        res.json(appointments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching appointments' });
    }
};

module.exports = {
    createAppointment,
    getAppointments
};

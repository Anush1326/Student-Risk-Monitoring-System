const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, AcademicRecord } = require('../models/sql');

// Helper to format student data matches frontend expectation
const formatValidStudent = (user) => {
    const u = user.toJSON();
    const record = u.academic || {};

    return {
        ...u,
        attendance: {
            present: record.attendance_present || 0,
            absent: (record.attendance_total || 0) - (record.attendance_present || 0),
            percentage: record.percentage || 0,
            total: record.attendance_total || 0
        },
        fees: {
            total: record.fees_total || 0,
            paid: record.fees_paid || 0,
            pending: record.fees_pending || 0
        },
        marks: record.marks_avg || 0,
        riskProfile: {
            level: record.risk_level || 'Safe',
            score: record.risk_score || 0
        }
    };
};

const { Op } = require('sequelize');

const login = async (req, res) => {
    // req.body.rollNumber might contain an email if the user typed it there
    const { rollNumber, password, role } = req.body;

    if (!rollNumber || !password) {
        return res.status(400).json({ message: 'Roll Number/Email and Password are required' });
    }

    try {
        // Find user by Roll Number Only
        const user = await User.findOne({
            where: { rollNumber: rollNumber },
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Validate Role (Ensure Admin/Staff can't log in as Student and vice versa)
        if (role && user.role !== role) {
            // Special Case: Allow 'admin' to log in even if 'staff' is selected (as admin is super-staff)
            if (!(user.role === 'admin' && role === 'staff')) {
                return res.status(401).json({ message: `Access denied. You are not registered as a ${role}.` });
            }
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate Token
        // Payload includes id, email, role, name, rollNumber
        const payload = {
            id: user.id,
            email: user.email,
            role: user.role,
            name: user.name,
            rollNumber: user.rollNumber
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

        // Return formatted user object
        const formattedUser = formatValidStudent(user);
        delete formattedUser.password;

        res.json({
            token,
            user: formattedUser
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

const getMe = async (req, res) => {
    try {
        // req.user contains the token payload
        const user = await User.findByPk(req.user.id, {
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const formattedUser = formatValidStudent(user);
        delete formattedUser.password;

        res.json(formattedUser);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};


module.exports = {
    login,
    getMe
};

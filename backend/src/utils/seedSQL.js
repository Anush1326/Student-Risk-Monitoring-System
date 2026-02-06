const { sequelize, connectSQL } = require('../config/db');
const { User, Subject, Enrollment, Assignment, FacultySubject, Notice } = require('../models/sql');
const bcrypt = require('bcryptjs');

const seedSQL = async () => {
    try {
        await connectSQL();
        await sequelize.sync({ force: true }); // WARNING: This clears the DB
        console.log('Database synced (cleared)');

        const passwordHash = await bcrypt.hash('password123', 10);

        // 1. Create Users
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@example.com',
            rollNumber: 'ADM001',
            password: passwordHash,
            role: 'admin'
        });

        console.log('Users created (Admin only)');

        // 6. Create Notices
        await Notice.create({
            title: 'Welcome Back',
            content: 'Welcome to the new term!',
            targetRole: 'all',
            postedBy: admin.id
        });



        console.log('Seeding complete');
        process.exit();

    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
};

seedSQL();

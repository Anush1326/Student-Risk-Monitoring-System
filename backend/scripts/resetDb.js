const { sequelize } = require('../src/config/db');
const User = require('../src/models/sql/User');
const AcademicRecord = require('../src/models/sql/AcademicRecord');
const Appointment = require('../src/models/sql/Appointment');
const bcrypt = require('bcryptjs');

const resetDb = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB...');

        // Verify safety
        // const readline = require('readline').createInterface({ input: process.stdin, output: process.stdout });
        // We assume user permission from chat "clear all the mock data"

        console.log('Clearing all data...');

        // Force sync to drop and recreate tables (Cleanest way)
        await sequelize.sync({ force: true });

        console.log('Tables recreated. Creating default Admin...');

        // Create Default Admin
        const hashedPassword = await bcrypt.hash('admin123', 10);
        await User.create({
            name: 'System Admin',
            email: 'admin@srm.com',
            password: hashedPassword,
            role: 'admin',
            rollNumber: 'ADMIN001'
        });

        console.log('--- DATABASE RESET COMPLETE ---');
        console.log('Default Login:');
        console.log('Email: admin@srm.com');
        console.log('Pass:  admin123');

    } catch (err) {
        console.error('Reset Failed:', err);
    } finally {
        await sequelize.close();
    }
};

resetDb();

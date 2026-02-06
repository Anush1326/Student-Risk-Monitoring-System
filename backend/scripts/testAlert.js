const { sequelize } = require('../src/config/db');
const User = require('../src/models/sql/User');
const { notifyRiskAlert } = require('../src/services/notificationService');

const runTest = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB.');

        // 1. Fetch a real student
        let student = await User.findOne({ where: { role: 'student' } });

        if (!student) {
            console.log('No students found. Creating mock student...');
            student = {
                name: 'Test Student',
                rollNumber: 'TEST001',
                phoneNumber: '+919999988888' // Example
            };
        } else {
            console.log(`Found Student: ${student.name}`);
            // Update phone if missing for demo
            if (!student.phoneNumber) {
                student.phoneNumber = '+919876543210';
            }
        }

        console.log('--- TRIGGERING ALERT ---');
        await notifyRiskAlert(student, 'High');
        console.log('--- DONE ---');

    } catch (err) {
        console.error('Test Failed:', err);
    } finally {
        await sequelize.close(); // Close connection to exit script
    }
};

runTest();

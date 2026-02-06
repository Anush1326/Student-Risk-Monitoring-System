const { sequelize } = require('../src/config/db');
const User = require('../src/models/sql/User');
const AcademicRecord = require('../src/models/sql/AcademicRecord'); // Added this
const bcrypt = require('bcryptjs');

const createUser = async () => {
    // Usage: node scripts/createUser.js <name> <email> <password> <role> <rollNumber>
    const [name, email, password, role, rollNumber] = process.argv.slice(2);

    if (!name || !email || !password || !role || !rollNumber) {
        console.log("Usage: node scripts/createUser.js <name> <email> <password> <role> <rollNumber>");
        console.log("Roles: admin, staff, student");
        process.exit(1);
    }

    try {
        await sequelize.authenticate();
        console.log('Connected to DB.');

        // Check if email or rollNumber exists
        const existingEmail = await User.findOne({ where: { email } });
        if (existingEmail) {
            console.error(`Error: User with email ${email} already exists.`);
            process.exit(1);
        }

        const existingRoll = await User.findOne({ where: { rollNumber } });
        if (existingRoll) {
            console.error(`Error: User with Roll Number ${rollNumber} already exists.`);
            process.exit(1);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role,
            rollNumber
        });

        // NEW: If the user is a student, create a blank academic record so they show up in dashboard
        if (role === 'student') {
            await AcademicRecord.create({
                userId: user.id,
                department: 'General',
                studentClass: 'Year 1',
                attendance_total: 0,
                attendance_present: 0,
                percentage: 0,
                marks_avg: 0
            });
            console.log('Record:      Blank Academic Record initialized for student.');
        }

        console.log('--- USER CREATED ---');
        console.log(`Name:        ${user.name}`);
        console.log(`Roll Number: ${user.rollNumber}`);
        console.log(`Role:        ${user.role}`);
        console.log(`Email:       ${user.email}`);
        console.log('---------------------');

    } catch (err) {
        console.error('Creation Failed:', err);
    } finally {
        await sequelize.close();
    }
};

createUser();

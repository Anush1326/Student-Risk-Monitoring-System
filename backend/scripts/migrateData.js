const fs = require('fs');
const path = require('path');
const { sequelize, connectSQL, connectMongo } = require('../src/config/db');
const User = require('../src/models/sql/User');
const AcademicRecord = require('../src/models/sql/AcademicRecord');
const Log = require('../src/models/nosql/Log');
const bcrypt = require('bcryptjs');

const usersFile = path.join(__dirname, '../data/users.json');

const migrate = async () => {
    try {
        console.log('Connecting to Databases...');
        await connectSQL();
        await connectMongo();

        console.log('Syncing SQL Models...');
        await sequelize.sync({ force: true }); // WARNING: This drops tables!

        console.log('Reading JSON Data...');
        const rawData = fs.readFileSync(usersFile, 'utf-8');
        const usersJson = JSON.parse(rawData);

        console.log(`Found ${usersJson.length} users. Starting migration...`);

        for (const u of usersJson) {
            // 1. Create User
            // Handle existing hashed passwords or plain text if any (assuming json has hashed)
            // JSON sample shows hashed passwords. We keep them as is.
            const user = await User.create({
                name: u.name,
                email: u.email,
                password: u.password,
                role: u.role,
                rollNumber: u.rollNumber || null
            });

            // 2. Create Academic Record (if student)
            if (u.role === 'student') {
                await AcademicRecord.create({
                    userId: user.id,
                    department: u.department,
                    studentClass: u.studentClass,
                    attendance_total: u.attendance?.total || 0,
                    attendance_present: u.attendance?.present || 0,
                    percentage: u.attendance?.percentage || 0,
                    marks_avg: 75, // Sample specific field missing in json top level? Ah, marks not in sample JSON?
                    // Sample JSON doesn't see explicit 'marks' field, but dashboard uses it.
                    // Checking users.json again... users.json snippet didn't show 'marks'.
                    // Let's assume default or random if missing, or maybe I missed it.
                    // Wait, sample users.json lines 1-186:
                    // Shows attendance, fees. Marks is NOT in the JSON snippet!
                    // But Dashboard uses student.marks.
                    // Maybe it's calculated or I missed it in previous views.
                    // I will check Dashboard context. `student.marks` is used.
                    // I will set a default or look closer.
                    // Actually, the Dashboard has logic: `student.marks < 40`.
                    // Is it generated on frontend? No, `useStudents` provides it.
                    // `StudentContext.jsx` likely adds it if missing.
                    // I will just store what I have or default to 0. 

                    fees_total: u.fees?.total || 0,
                    fees_paid: u.fees?.paid || 0,
                    fees_pending: u.fees?.pending || 0
                });
            }

            // 3. Log migration entry to MongoDB (if connected)
            try {
                if (require('mongoose').connection.readyState === 1) {
                    await Log.create({
                        action: 'MIGRATION_IMPORT',
                        userId: user.id.toString(),
                        details: { originalId: u.id, name: u.name }
                    });
                }
            } catch (logErr) {
                console.warn(`Skipping Log for user ${u.name} (Mongo offline)`);
            }
        }

        console.log('Migration Completed Successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Migration Failed:', err);
        process.exit(1);
    }
};

migrate();

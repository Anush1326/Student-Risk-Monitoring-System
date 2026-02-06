const { sequelize } = require('./src/config/db');
const User = require('./src/models/sql/User');
const AcademicRecord = require('./src/models/sql/AcademicRecord');

async function checkAttendance() {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        const students = await User.findAll({
            where: { role: 'student' },
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        console.log(`Found ${students.length} students.`);

        students.forEach(s => {
            const student = s.toJSON();
            const record = student.academic || {};
            console.log(`Student: ${student.name} (${student.rollNumber})`);
            console.log(`  Academic Record:`, JSON.stringify(record, null, 2));
            console.log('----------------------------------');
        });
    } catch (err) {
        console.error('Unable to connect to the database:', err);
    } finally {
        await sequelize.close();
    }
}

checkAttendance();

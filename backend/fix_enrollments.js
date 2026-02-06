const { sequelize } = require('./src/config/db');
const { User, AcademicRecord, Subject, Enrollment } = require('./src/models/sql');

const backfillEnrollments = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database Connected.');

        const students = await User.findAll({
            where: { role: 'student' },
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        console.log(`Found ${students.length} students to check.`);

        let totalEnrolled = 0;

        for (const student of students) {
            const record = student.academic;
            if (!record) continue;

            const department = record.department || 'General';
            const year = record.studentClass || 'Year 1';

            // Find matching subjects
            const subjects = await Subject.findAll({
                where: { department, year }
            });

            if (subjects.length === 0) continue;

            for (const sub of subjects) {
                const [enrollment, created] = await Enrollment.findOrCreate({
                    where: {
                        studentId: student.id,
                        subjectId: sub.id
                    },
                    defaults: {
                        academicYear: '2025-2026'
                    }
                });

                if (created) {
                    console.log(`Enrolled ${student.name} (${student.rollNumber}) in ${sub.name}`);
                    totalEnrolled++;
                }
            }
        }

        console.log(`Backfill Complete. Created ${totalEnrolled} new enrollments.`);
        process.exit(0);
    } catch (error) {
        console.error('Error during backfill:', error);
        process.exit(1);
    }
};

backfillEnrollments();

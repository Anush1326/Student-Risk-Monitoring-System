const { User, AcademicRecord } = require('./src/models/sql');
const { sequelize } = require('./src/config/db'); // Correct import

async function verifyUserUpdate() {
    try {
        console.log('Starting verification...');

        // 1. Create a test student
        const email = `test_edit_${Date.now()}@test.com`;
        const student = await User.create({
            name: 'Original Name',
            email: email,
            password: 'password123',
            role: 'student',
            rollNumber: 'TEST001'
        });

        await AcademicRecord.create({
            userId: student.id,
            department: 'CSE',
            studentClass: 'Year 1',
            marks: 80,
            presentHours: 100,
            absentHours: 10
        });

        console.log('Test student created:', student.id);

        // 2. Perform Update
        const updatedData = {
            name: 'Updated Name',
            email: `updated_${email}`,
            department: 'ECE',
            studentClass: 'Year 2',
            marks: 90,
            attendance: 95, // Percentage
            feesPending: 5000
        };

        const user = await User.findByPk(student.id, {
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        if (user) {
            user.name = updatedData.name;
            user.email = updatedData.email;
            await user.save();

            let academic = user.academic;
            if (academic) {
                academic.department = updatedData.department;
                academic.studentClass = updatedData.studentClass;
                academic.marks = updatedData.marks;
                academic.presentHours = updatedData.attendance;
                academic.feesPending = updatedData.feesPending;
                await academic.save();
            }
        }

        // 3. Verify Updates
        const verifiedUser = await User.findByPk(student.id, {
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        if (verifiedUser.name === 'Updated Name' && verifiedUser.academic.department === 'ECE') {
            console.log('✅ User update verification successful!');
        } else {
            console.error('❌ User update verification failed!', verifiedUser.name, verifiedUser.academic?.department);
        }

        // 4. Test Delete
        await verifiedUser.destroy();
        const deletedUser = await User.findByPk(student.id);
        if (!deletedUser) {
            console.log('✅ User deletion verification successful!');
        } else {
            console.error('❌ User deletion verification failed!');
        }

    } catch (error) {
        console.error('Error during verification:', error);
    } finally {
        process.exit(0);
    }
}

verifyUserUpdate();

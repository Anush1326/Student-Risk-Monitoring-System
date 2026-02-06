const mongoose = require('mongoose');
const { sequelize } = require('../src/config/db');
const User = require('../src/models/sql/User');
const AcademicRecord = require('../src/models/sql/AcademicRecord');

// Helper: Calculate Risk Level Sync (Copied from userController.js)
const calculateRiskDetails = (percentage, marks, feesPaid, feesTotal) => {
    percentage = parseFloat(percentage || 0);
    marks = parseFloat(marks || 0);
    feesPaid = parseFloat(feesPaid || 0);
    feesTotal = parseFloat(feesTotal || 95000); // Default total

    // 1. Attendance Score = Attendance %
    const attendanceScore = percentage;

    // 2. Academic Score = Marks %
    const academicScore = marks;

    // 3. Fees Score = min((fees_paid_percentage / 50) * 100, 100)
    const feesPaidPercentage = feesTotal > 0 ? (feesPaid / feesTotal) * 100 : 100;
    const feesScore = Math.min((feesPaidPercentage / 50) * 100, 100);

    // 4. Combined Percentage
    const combinedPercentage = (attendanceScore + feesScore + academicScore) / 3;

    // 5. Risk Classification
    let risk = 'High';
    if (combinedPercentage >= 75) risk = 'Safe';
    else if (combinedPercentage >= 50) risk = 'Low';
    else if (combinedPercentage >= 25) risk = 'Medium';

    return {
        riskLevel: risk,
        riskScore: Math.round(combinedPercentage)
    };
};

const recalculateAll = async () => {
    try {
        await sequelize.authenticate();
        console.log('SQL Connected');

        const students = await User.findAll({
            where: { role: 'student' },
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        console.log(`Found ${students.length} students.`);

        for (const student of students) {
            if (!student.academic) {
                console.log(`Skipping ${student.name} (No academic record)`);
                continue;
            }

            const record = student.academic;
            const details = calculateRiskDetails(
                record.percentage,
                record.marks_avg,
                record.fees_paid,
                record.fees_total || 95000
            );

            console.log(`Updating ${student.name}: ${record.risk_level} (${record.risk_score || 0}) -> ${details.riskLevel} (${details.riskScore})`);

            record.risk_level = details.riskLevel;
            record.risk_score = details.riskScore;
            await record.save();
        }

        console.log('Recalculation Complete.');
        process.exit(0);
    } catch (err) {
        console.error('Error:', err);
        process.exit(1);
    }
};

recalculateAll();

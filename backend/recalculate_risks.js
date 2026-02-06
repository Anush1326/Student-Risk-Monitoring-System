const { sequelize } = require('./src/config/db');
const AcademicRecord = require('./src/models/sql/AcademicRecord');

const recalculateAllRisks = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB...');

        const records = await AcademicRecord.findAll();
        let updatedCount = 0;

        for (const record of records) {
            const percentage = record.percentage || 0;
            const marks_avg = record.marks_avg || 0;
            const fees_pending = record.fees_pending || 0;

            let risk = 'Safe';

            // Logic matching userController.js fallback
            if (percentage < 75 || marks_avg < 40 || fees_pending > 50000) risk = 'High';
            else if (percentage < 85 || marks_avg < 60 || fees_pending > 20000) risk = 'Medium';
            else if (percentage < 90 || marks_avg < 75 || fees_pending > 0) risk = 'Low';
            else risk = 'Safe';

            if (record.risk_level !== risk) {
                console.log(`Updating User ${record.userId}: ${record.risk_level} -> ${risk} (Att: ${percentage}, Marks: ${marks_avg}, Fees: ${fees_pending})`);
                record.risk_level = risk;
                await record.save();
                updatedCount++;
            }
        }

        console.log(`Recalculation Complete. Updated ${updatedCount} records.`);

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await sequelize.close();
    }
};

recalculateAllRisks();

const cron = require('node-cron');
const { Op } = require('sequelize');
const User = require('../models/sql/User');
const AcademicRecord = require('../models/sql/AcademicRecord');
const { notifyRiskAlert } = require('./notificationService');

const initCronJobs = () => {
    console.log('Initializing Cron Jobs...');

    // Run every day at midnight: '0 0 * * *'
    // For demo: Run every minute: '* * * * *'
    // I will use every minute for verification purposes, then switch to daily.
    cron.schedule('*/5 * * * *', async () => {
        console.log('[CRON] Running Risk Assessment Check...');
        try {
            // Find students with High Risk profiles
            const students = await User.findAll({
                where: { role: 'student' },
                include: [{
                    model: AcademicRecord,
                    as: 'academic',
                    where: { risk_level: 'High' }
                }]
            });

            console.log(`[CRON] Found ${students.length} High Risk students.`);

            for (const student of students) {
                // Send alert
                await notifyRiskAlert(student, 'High');
            }
        } catch (error) {
            console.error('[CRON] Error during risk check:', error);
        }
    });
};

module.exports = initCronJobs;

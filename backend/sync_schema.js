const { sequelize } = require('./src/config/db');
const { DailyAttendance } = require('./src/models/sql');

const syncSchema = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connection has been established successfully.');

        // Sync only DailyAttendance (or alter)
        await DailyAttendance.sync({ alter: true });
        console.log('DailyAttendance table synced.');

        process.exit(0);
    } catch (error) {
        console.error('Unable to connect to the database:', error);
        process.exit(1);
    }
};

syncSchema();

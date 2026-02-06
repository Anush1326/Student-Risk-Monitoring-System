const { sequelize } = require('./src/config/db');
const AcademicRecord = require('./src/models/sql/AcademicRecord');

async function checkTable() {
    try {
        await sequelize.authenticate();
        const records = await AcademicRecord.findAll();
        console.log(`Found ${records.length} records in academic_records table.`);
        records.forEach(r => {
            console.log(JSON.stringify(r.toJSON(), null, 2));
        });
    } catch (err) {
        console.error(err);
    } finally {
        await sequelize.close();
    }
}

checkTable();

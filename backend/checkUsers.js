const { sequelize } = require('./src/config/db');
const User = require('./src/models/sql/User');

async function checkUsers() {
    try {
        await sequelize.authenticate();
        const users = await User.findAll();
        users.forEach(u => {
            console.log(`User: ${u.name}, Email: ${u.email}, Role: ${u.role}, Roll: ${u.rollNumber}`);
        });
    } catch (err) {
        console.error(err);
    } finally {
        await sequelize.close();
    }
}

checkUsers();

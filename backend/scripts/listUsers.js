const { sequelize } = require('../src/config/db');
const User = require('../src/models/sql/User');

const listUsers = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB.');
        const users = await User.findAll();
        console.log('--- ALL USERS ---');
        users.forEach(u => console.log(`ID: ${u.id}, Name: ${u.name}, Email: ${u.email}`));
        console.log('-----------------');
    } catch (err) {
        console.error(err);
    } finally {
        await sequelize.close();
    }
};

listUsers();

const { sequelize } = require('../src/config/db');
const User = require('../src/models/sql/User');

const getRollNumbers = async () => {
    try {
        await sequelize.authenticate();
        const users = await User.findAll();
        users.forEach(u => console.log(`User: ${u.name}, Roll No: ${u.rollNumber}`));
    } catch (err) {
        console.error(err);
    } finally {
        await sequelize.close();
    }
};

getRollNumbers();

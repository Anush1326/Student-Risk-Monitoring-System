const { sequelize } = require('../src/config/db');
const User = require('../src/models/sql/User');
const bcrypt = require('bcryptjs');

const createAdmin = async () => {
    // Usage: node scripts/createAdmin.js <email> <password> <name>
    const args = process.argv.slice(2);
    const email = args[0] || 'admin_new@srm.com';
    const password = args[1] || 'admin123';
    const name = args[2] || 'Admin User';
    const rollNumber = `ADMIN${Math.floor(Math.random() * 10000)}`;

    try {
        await sequelize.authenticate();
        console.log('Connected to DB.');

        // Check if exists
        const existing = await User.findOne({ where: { email } });
        if (existing) {
            console.error(`Error: User with email ${email} already exists.`);
            process.exit(1);
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'admin',
            rollNumber
        });

        console.log('--- ADMIN CREATED ---');
        console.log(`Name:  ${admin.name}`);
        console.log(`Email: ${admin.email}`);
        console.log(`Pass:  ${password}`);
        console.log('---------------------');

    } catch (err) {
        console.error('Creation Failed:', err);
    } finally {
        await sequelize.close();
    }
};

createAdmin();

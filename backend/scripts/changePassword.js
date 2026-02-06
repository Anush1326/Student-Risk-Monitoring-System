const { sequelize } = require('../src/config/db');
const User = require('../src/models/sql/User');
const bcrypt = require('bcryptjs');

const changePassword = async () => {
    // Usage: node scripts/changePassword.js <rollNumber> <newPassword>
    const [rollNumber, newPassword] = process.argv.slice(2);

    if (!rollNumber || !newPassword) {
        console.log("Usage: node scripts/changePassword.js <rollNumber> <newPassword>");
        process.exit(1);
    }

    try {
        await sequelize.authenticate();
        const user = await User.findOne({ where: { rollNumber } });

        if (!user) {
            console.error(`User with Roll Number ${rollNumber} not found.`);
            process.exit(1);
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        console.log(`Successfully updated password for ${user.name} (${rollNumber})`);
    } catch (err) {
        console.error('Update Failed:', err);
    } finally {
        await sequelize.close();
    }
};

changePassword();

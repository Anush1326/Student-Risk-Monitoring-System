const { sequelize } = require('../src/config/db');
const User = require('../src/models/sql/User');
const { Op } = require('sequelize');

const cleanupUsers = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB.');

        // Delete everyone EXCEPT ID 1 (System Admin)
        const count = await User.destroy({
            where: {
                id: { [Op.ne]: 1 }
            }
        });

        console.log(`Deleted ${count} users.`);
        console.log('Only System Admin (ID 1) remains.');

    } catch (err) {
        console.error('Cleanup Failed:', err);
    } finally {
        await sequelize.close();
    }
};

cleanupUsers();

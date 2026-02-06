const { sequelize } = require('./src/config/db');
const User = require('./src/models/sql/User');
const AcademicRecord = require('./src/models/sql/AcademicRecord');

const debugUser = async () => {
    try {
        await sequelize.authenticate();
        console.log('Connected to DB...');

        const user = await User.findOne({
            where: { name: 'Anush G' },
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        if (!user) {
            console.log("User 'anush' not found. Trying 'Anush'...");
            const user2 = await User.findOne({
                where: { name: 'Anush' },
                include: [{ model: AcademicRecord, as: 'academic' }]
            });
            if (!user2) {
                console.log("User 'Anush' not found. Listing all users...");
                const all = await User.findAll({ attributes: ['name'] });
                console.log(all.map(u => u.name));
                return;
            }
            console.log(JSON.stringify(user2, null, 2));
            return;
        }

        console.log(JSON.stringify(user, null, 2));

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await sequelize.close();
    }
};

debugUser();

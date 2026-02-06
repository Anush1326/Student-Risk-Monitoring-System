const fs = require('fs');
const path = require('path');

const usersPath = path.join(__dirname, '../../data/users.json');

const getUsers = () => {
    if (!fs.existsSync(usersPath)) {
        return [];
    }
    const data = fs.readFileSync(usersPath, 'utf8');
    return JSON.parse(data);
};

const findUserByEmail = (email) => {
    const users = getUsers();
    return users.find(u => u.email === email);
};

const findUserById = (id) => {
    const users = getUsers();
    return users.find(u => u.id === id);
};

const findUserByRollNumber = (rollNumber) => {
    const users = getUsers();
    return users.find(u => u.rollNumber === rollNumber);
};

const updateUser = (updatedUser) => {
    const users = getUsers();
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
        users[index] = updatedUser;
        fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
        return true;
    }
    return false;
};

module.exports = {
    getUsers, // Exported for controller use
    findUserByEmail,
    findUserById,
    findUserByRollNumber,
    updateUser
};

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/auth/login';

async function testLogin(identifier, password, role) {
    try {
        console.log(`Testing Login: ID=${identifier}, Role=${role}...`);
        const res = await axios.post(BASE_URL, {
            rollNumber: identifier, // Interface currently uses 'rollNumber' field for ID
            password: password,
            role: role
        });
        console.log(`SUCCESS: ${res.status}`, res.data.user.name);
    } catch (err) {
        console.error(`FAILED: ${err.response ? err.response.status : err.code} - ${err.response ? err.response.data.message : err.message}`);
    }
}

async function runTests() {
    console.log("--- Testing Admin Login ---");
    // 1. Correct credentials, Role Staff (Admin acts as Staff in UI usually)
    await testLogin('admin@srm.com', 'admin123', 'staff');

    // 2. Correct credentials, Role Staff, using Roll Number
    await testLogin('ADMIN001', 'admin123', 'staff');

    // 3. User mistake? Role Student with Admin creds
    await testLogin('admin@srm.com', 'admin123', 'student');
}

runTests();

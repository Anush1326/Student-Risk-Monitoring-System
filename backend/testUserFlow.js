const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
let adminToken = '';

async function loginAdmin() {
    try {
        console.log('1. Logging in as Admin...');
        const res = await axios.post(`${BASE_URL}/auth/login`, {
            rollNumber: 'admin@srm.com',
            password: 'admin123',
            role: 'staff' // Admin uses staff login
        });
        adminToken = res.data.token;
        console.log('   ✅ Admin Logged In. Token received.');
    } catch (err) {
        console.error('   ❌ Admin Login Failed:', err.response?.data?.message || err.message);
        process.exit(1);
    }
}

async function createStudent() {
    try {
        console.log('2. Creating New Student via API...');
        const newStudent = {
            name: "Auto Test Student",
            email: "autotest@student.com",
            password: "password123",
            rollNo: "AUTO999",
            department: "CSE",
            studentClass: "Year 1",
            attendance: 85,
            marks: 75,
            feesPending: 0
        };

        const res = await axios.post(`${BASE_URL}/users/create-student`, newStudent, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        console.log('   ✅ Student Created:', res.data.message);
    } catch (err) {
        // If already exists, that's fine for testing login
        if (err.response?.status === 400) {
            console.log('   ⚠️ Student already exists, proceeding to login test...');
        } else {
            console.error('   ❌ Create Student Failed:', err.response?.data?.message || err.message);
            process.exit(1);
        }
    }
}

async function loginAsNewStudent() {
    try {
        console.log('3. Logging in as New Student...');
        const res = await axios.post(`${BASE_URL}/auth/login`, {
            rollNumber: 'autotest@student.com', // Testing Email Login support
            password: 'password123',
            role: 'student'
        });
        console.log(`   ✅ Success! Logged in as: ${res.data.user.name} (${res.data.user.rollNumber})`);
    } catch (err) {
        console.error('   ❌ Student Login Failed:', err.response?.data?.message || err.message);
    }
}

async function run() {
    await loginAdmin();
    await createStudent();
    await loginAsNewStudent();
}

run();

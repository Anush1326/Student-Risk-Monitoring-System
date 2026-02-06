const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testAttendanceWindow() {
    try {
        console.log(`Current Time (System): ${new Date().toLocaleTimeString()}`);
        console.log('Testing Attendance Update (Expect 403 Forbidden)...');

        // Login as admin to get token
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            rollNumber: 'admin@srm.com',
            password: 'admin123',
            role: 'staff'
        });
        const token = loginRes.data.token;

        // Try to update attendance
        const res = await axios.post(`${BASE_URL}/users/attendance`, {
            attendance: [{ studentId: 1, status: 'present' }]
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('❌ Unexpected Success:', res.data);
    } catch (err) {
        if (err.response) {
            console.log(`✅ Success (Caught expected error): ${err.response.status} - ${err.response.data.message}`);
        } else {
            console.error('❌ Error:', err.message);
        }
    }
}

testAttendanceWindow();

const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testRiskLogic() {
    try {
        console.log('Testing Risk Logic Fix...');

        // 1. Create a "Safe" Student
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            rollNumber: 'admin@srm.com', password: 'admin123', role: 'staff'
        });
        const token = loginRes.data.token;

        const newStudent = {
            name: "Good Student",
            email: "good@student.com",
            password: "password123",
            rollNo: "GOOD001",
            department: "CSE",
            studentClass: "Year 1",
            attendance: 95,
            marks: 90,
            feesPending: 0
        };

        try {
            await axios.post(`${BASE_URL}/users/create-student`, newStudent, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Created Student.');
        } catch (e) { console.log('Student likely exists, proceeding...'); }

        // 2. Fetch and Check Risk
        const studentsRes = await axios.get(`${BASE_URL}/users/students`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const student = studentsRes.data.find(s => s.rollNo === 'GOOD001');
        if (student) {
            console.log(`Student Risk Level: ${student.riskProfile.level}`);
            if (student.riskProfile.level === 'Safe') {
                console.log('✅ PASS: Student is labeled Safe.');
            } else {
                console.log('❌ FAIL: Student is NOT Safe.');
            }
        } else {
            console.log('❌ FAIL: Created student not found.');
        }

    } catch (err) {
        console.error('Error:', err.message);
    }
}

testRiskLogic();

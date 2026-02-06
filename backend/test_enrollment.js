const axios = require('axios');

async function testEnrollment() {
    try {
        const rollNo = `TEST_${Date.now()}`;
        console.log(`Creating student with Roll No: ${rollNo}`);

        const response = await axios.post('http://localhost:5000/api/users/create-student', {
            name: 'Auto Enroll Test',
            password: 'password123',
            rollNo: rollNo,
            department: 'CSE', // Ensure this matches an existing subject dept
            studentClass: 'Year 1' // Ensure this matches an existing subject year
        });

        if (response.data.success) {
            console.log('Student created successfully.');
            // Now fetching student details to check enrollment logic, 
            // but we need a way to check enrollment. 
            // We can check the logs or use the subject endpoints if accessible.
            // For now, if the server log shows "Auto-enrolled...", we are good.
        } else {
            console.error('Failed to create student:', response.data);
        }
    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

testEnrollment();

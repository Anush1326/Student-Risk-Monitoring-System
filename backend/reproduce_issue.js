const fetch = require('node-fetch');

async function testAddUser() {
    try {
        const response = await fetch('http://localhost:5000/api/users/add', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // Add Authorization header if needed, but for now assuming public or mocked auth
                // Actually userController.addUser usually requires admin rights.
                // We might need to login first or hack it.
                // Let's assume we need a token.
            },
            body: JSON.stringify({
                name: "Test Student",
                rollNo: "TEST001",
                password: "password123",
                role: "student",
                department: "CSE",
                studentClass: "Year 1",
                semester: "Sem 1",
                presentHours: "",
                absentHours: "",
                marks: "",
                feesPending: ""
            })
        });

        const data = await response.json();
        console.log('Status:', response.status);
        console.log('Body:', data);
    } catch (error) {
        console.error('Error:', error);
    }
}

testAddUser();

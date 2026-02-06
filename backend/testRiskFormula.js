// Using native fetch in Node 18+

async function testRisk() {
    const baseUrl = 'http://localhost:5000/api';

    try {
        // 1. Login
        console.log("Logging in...");
        const loginRes = await fetch(`${baseUrl}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rollNumber: 'ADM001', password: 'password123', role: 'admin' })
        });
        const loginData = await loginRes.json();
        const token = loginData.token;
        if (!token) throw new Error("Login failed");

        // 2. Create Student with User's Scenario
        // 101h Pres, 19h Abs -> 84.2%
        // Marks 78
        // Fees Pending 20000
        const student = {
            name: "Risk Debug User",
            email: `riskdebug_${Date.now()}@example.com`,
            password: "password123",
            rollNo: `RISK${Date.now()}`,
            department: "CSE",
            studentClass: "Year 2",
            presentHours: 101,
            absentHours: 19,
            marks: 78,
            feesPending: 20000
        };

        console.log("Creating Student...");
        const createRes = await fetch(`${baseUrl}/users/create-student`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(student)
        });
        const createData = await createRes.json();
        console.log("Creation:", createData);

        // 3. Fetch Student to check Risk
        console.log("Fetching Students...");
        const listRes = await fetch(`${baseUrl}/users/students`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const students = await listRes.json();

        const target = students.find(s => s.rollNo === student.rollNo);
        if (target) {
            console.log("Target Student Found:", target.name);
            console.log("Attendance:", target.attendance);
            console.log("Marks:", target.marks);
            console.log("Fees:", target.fees);
            console.log("Risk Profile:", target.riskProfile);
        } else {
            console.log("Student not found in list");
        }

    } catch (e) {
        console.error("Error:", e);
    }
}

testRisk();

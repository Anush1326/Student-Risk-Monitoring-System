const axios = require('axios');
const LOGIN_URL = 'http://localhost:5000/api/auth/login';
const SUBJECTS_URL = 'http://localhost:5000/api/subjects';
const MARKS_UPDATE_URL = 'http://localhost:5000/api/marks/update';
const MARKS_SUBJECT_URL = 'http://localhost:5000/api/marks/subject';

async function testMarks() {
    try {
        // 1. Login as Admin
        console.log('Logging in...');
        const loginRes = await axios.post(LOGIN_URL, {
            rollNumber: 'admin@srm.com',
            password: 'admin123',
            role: 'staff' // Using staff role as per testAdminLogin.js
        });
        const token = loginRes.data.token;
        console.log('Logged in. Token received.');

        // 2. Get Subjects
        console.log('Fetching subjects...');
        const subjectsRes = await axios.get(SUBJECTS_URL, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (!subjectsRes.data.data || subjectsRes.data.data.length === 0) {
            console.log('No subjects found. Skipping marks test.');
            return;
        }

        const subject = subjectsRes.data.data[0];
        console.log(`Testing with Subject: ${subject.name} (ID: ${subject.id})`);

        // 3. Update Marks
        // Check for students first
        console.log(`Fetching marks for subject ${subject.id}...`);
        const marksRes = await axios.get(`${MARKS_SUBJECT_URL}/${subject.id}`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        const students = marksRes.data.data;
        if (students.length === 0) {
            console.log('No students enrolled in this subject. Cannot test update.');
        } else {
            console.log(`Found ${students.length} students. Updating marks for first student...`);
            const studentId = students[0].studentId;

            const updatePayload = {
                subjectId: subject.id,
                examType: 'Internal 1 Testing',
                updates: [
                    { studentId: studentId, score: 95 }
                ]
            };

            await axios.post(MARKS_UPDATE_URL, updatePayload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('Marks updated successfully.');

            // 4. Verify Update
            const verifyRes = await axios.get(`${MARKS_SUBJECT_URL}/${subject.id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const verifiedStudent = verifyRes.data.data.find(s => s.studentId === studentId);
            const markEntry = verifiedStudent.marks.find(m => m.examType === 'Internal 1 Testing');

            if (markEntry && markEntry.score === 95) {
                console.log('Verification SUCCESS: Mark is 95.');
            } else {
                console.error('Verification FAILED: Mark mismatch.', markEntry);
            }
        }

    } catch (err) {
        console.error('Test Failed:', err.response ? err.response.data : err.message);
    }
}

testMarks();

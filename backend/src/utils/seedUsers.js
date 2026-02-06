const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const usersPath = path.join(__dirname, '../../data/users.json');

const seedUsers = async () => {
    const passwordHash = await bcrypt.hash('password123', 10);

    const users = [
        {
            id: '1',
            name: 'Admin User',
            email: 'admin@example.com',
            rollNumber: 'ADM001',
            password: passwordHash,
            role: 'admin'
        },
        {
            id: '2',
            name: 'Staff Member',
            email: 'staff@example.com',
            rollNumber: 'STF001',
            password: passwordHash,
            role: 'staff'
        },
        // CSE Students
        {
            id: '3',
            name: 'Arjun Mehta',
            email: 'arjun@example.com',
            rollNumber: 'CS2101',
            password: passwordHash,
            role: 'student',
            department: 'CSE',
            studentClass: 'Year 3',
            attendance: { present: 102, absent: 8, total: 110, percentage: 92.7 },
            fees: { paid: 45000, pending: 0, total: 45000 }
        },
        {
            id: '4',
            name: 'Priya Sharma',
            email: 'priya@example.com',
            rollNumber: 'CS2102',
            password: passwordHash,
            role: 'student',
            department: 'CSE',
            studentClass: 'Year 3',
            attendance: { present: 88, absent: 12, total: 100, percentage: 88.0 },
            fees: { paid: 45000, pending: 0, total: 45000 }
        },
        {
            id: '5',
            name: 'Rahul Verma',
            email: 'rahul@example.com',
            rollNumber: 'CS2103',
            password: passwordHash,
            role: 'student',
            department: 'CSE',
            studentClass: 'Year 2',
            attendance: { present: 45, absent: 55, total: 100, percentage: 45.0 },
            fees: { paid: 20000, pending: 25000, total: 45000 } // High Risk
        },
        // ECE Students
        {
            id: '6',
            name: 'Ananya Roy',
            email: 'ananya@example.com',
            rollNumber: 'EC2101',
            password: passwordHash,
            role: 'student',
            department: 'ECE',
            studentClass: 'Year 3',
            attendance: { present: 95, absent: 5, total: 100, percentage: 95.0 },
            fees: { paid: 45000, pending: 0, total: 45000 }
        },
        {
            id: '7',
            name: 'Rohan Das',
            email: 'rohan@example.com',
            rollNumber: 'EC2102',
            password: passwordHash,
            role: 'student',
            department: 'ECE',
            studentClass: 'Year 2',
            attendance: { present: 60, absent: 40, total: 100, percentage: 60.0 },
            fees: { paid: 30000, pending: 15000, total: 45000 }
        },
        // MECH Students
        {
            id: '8',
            name: 'Ishita Patel',
            email: 'ishita@example.com',
            rollNumber: 'ME2101',
            password: passwordHash,
            role: 'student',
            department: 'MECH',
            studentClass: 'Year 4',
            attendance: { present: 98, absent: 2, total: 100, percentage: 98.0 },
            fees: { paid: 45000, pending: 0, total: 45000 }
        },
        {
            id: '9',
            name: 'Aditya Kumar',
            email: 'aditya@example.com',
            rollNumber: 'ME2102',
            password: passwordHash,
            role: 'student',
            department: 'MECH',
            studentClass: 'Year 2',
            attendance: { present: 78, absent: 22, total: 100, percentage: 78.0 },
            fees: { paid: 45000, pending: 0, total: 45000 }
        },
        // CIVIL Students
        {
            id: '10',
            name: 'Kavita Reddy',
            email: 'kavita@example.com',
            rollNumber: 'CV2101',
            password: passwordHash,
            role: 'student',
            department: 'CIVIL',
            studentClass: 'Year 1',
            attendance: { present: 82, absent: 18, total: 100, percentage: 82.0 },
            fees: { paid: 45000, pending: 0, total: 45000 }
        }
    ];

    fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
    console.log('Users seeded successfully');
};

seedUsers();

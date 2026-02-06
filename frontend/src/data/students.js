export const calculateRisk = (student) => {
    // 1. Attendance Score = Attendance %
    let attendanceScore = 0;
    if (typeof student.attendance === 'object' && student.attendance !== null) {
        attendanceScore = parseFloat(student.attendance.percentage || 0);
    } else {
        attendanceScore = parseFloat(student.attendance || 0);
    }

    // 2. Academic Score = Marks %
    const academicScore = parseFloat(student.marks || 0);

    // 3. Fees Score = min((fees_paid_percentage / 50) * 100, 100)
    // Assuming mock students have Fees Pending. We need Fees Paid.
    // Default mock total fees = 95000 if not specified
    const feesTotal = student.fees?.total || 95000;
    const feesPending = student.fees?.pending ?? student.feesPending ?? 0;
    const feesPaid = Math.max(0, feesTotal - feesPending);

    // Formula says: fees_paid_percentage / 50 * 100 which simplifies to fees_paid_percentage * 2
    const feesPaidPercentage = feesTotal > 0 ? (feesPaid / feesTotal) * 100 : 100;
    const feesScore = Math.min((feesPaidPercentage / 50) * 100, 100);

    // 4. Combined Percentage
    const combinedPercentage = (attendanceScore + feesScore + academicScore) / 3;

    // 5. Risk Classification
    let risk = 'High';
    if (combinedPercentage >= 75) risk = 'Safe';
    else if (combinedPercentage >= 50) risk = 'Low';
    else if (combinedPercentage >= 25) risk = 'Medium';

    // Generate factors for UI tooltip
    const risks = [];
    if (attendanceScore < 75) risks.push({ type: 'Attendance', severity: 'High', message: `Low Attendance: ${attendanceScore}%` });
    if (academicScore < 40) risks.push({ type: 'Academics', severity: 'High', message: `Failing Marks: ${academicScore}%` });
    if (feesScore < 50) risks.push({ type: 'Finance', severity: 'High', message: `High Fee Arrears` });

    return {
        score: Math.round(combinedPercentage),
        level: risk,
        factors: risks
    };
};

export const MOCK_STUDENTS = [
    { id: 1, name: "Arjun Mehta", rollNo: "CS2101", attendance: 92, marks: 88, feesPending: 0, department: "CSE" }, // Safe
    { id: 2, name: "Priya Sharma", rollNo: "CS2102", attendance: 88, marks: 72, feesPending: 0, department: "CSE" }, // Low
    { id: 3, name: "Rahul Verma", rollNo: "CS2103", attendance: 45, marks: 35, feesPending: 25000, department: "CSE" }, // High
    { id: 4, name: "Sneha Gupta", rollNo: "CS2104", attendance: 80, marks: 55, feesPending: 100000, department: "CSE" }, // Medium
    { id: 5, name: "Vikram Singh", rollNo: "CS2105", attendance: 76, marks: 55, feesPending: 0, department: "CSE" }, // Medium
    { id: 6, name: "Ananya Roy", rollNo: "EC2101", attendance: 88, marks: 82, feesPending: 0, department: "ECE" },
    { id: 7, name: "Rohan Das", rollNo: "EC2102", attendance: 60, marks: 45, feesPending: 15000, department: "ECE" }, // High
    { id: 8, name: "Ishita Patel", rollNo: "ME2101", attendance: 95, marks: 91, feesPending: 0, department: "MECH" },
    { id: 9, name: "Aditya Kumar", rollNo: "ME2102", attendance: 78, marks: 30, feesPending: 0, department: "MECH" }, // Medium
    { id: 10, name: "Kavita Reddy", rollNo: "CS2106", attendance: 82, marks: 78, feesPending: 0, department: "CSE" },
    { id: 11, name: "Manish Tiwari", rollNo: "CS2107", attendance: 70, marks: 65, feesPending: 5000, department: "CSE" },
    { id: 12, name: "Zara Khan", rollNo: "CS2108", attendance: 90, marks: 89, feesPending: 0, department: "CSE" },
];

export const getStudentsWithRisk = () => {
    return MOCK_STUDENTS.map(student => ({
        ...student,
        riskProfile: calculateRisk(student)
    }));
};

// Copied from userController.js
const calculateRiskDetails = (percentage, marks, feesPaid, feesTotal) => {
    percentage = parseFloat(percentage || 0);
    marks = parseFloat(marks || 0);
    feesPaid = parseFloat(feesPaid || 0);
    feesTotal = parseFloat(feesTotal || 95000); // Default total

    // 1. Attendance Score = Attendance %
    const attendanceScore = percentage;

    // 2. Academic Score = Marks %
    const academicScore = marks;

    // 3. Fees Score = min((fees_paid_percentage / 50) * 100, 100)
    const feesPaidPercentage = feesTotal > 0 ? (feesPaid / feesTotal) * 100 : 100;
    const feesScore = Math.min((feesPaidPercentage / 50) * 100, 100);

    // 4. Combined Percentage
    const combinedPercentage = (attendanceScore + feesScore + academicScore) / 3;

    // 5. Risk Classification
    let risk = 'High';
    if (combinedPercentage >= 75) risk = 'Safe';
    else if (combinedPercentage >= 50) risk = 'Low';
    else if (combinedPercentage >= 25) risk = 'Medium';

    return {
        inputs: { percentage, marks, feesPaid, feesTotal },
        scores: { attendanceScore, academicScore, feesScore, feesPaidPercentage },
        combinedPercentage,
        riskLevel: risk,
    };
};

// Test Case 1: User Reported Scenario
// Attendance 84.2%, Marks 78%, Fees Pending 20000 (Total 95000 -> Paid 75000)
const totalFees = 95000;
const pendingFees = 20000;
const paidFees = totalFees - pendingFees;

const result1 = calculateRiskDetails(84.2, 78, paidFees, totalFees);
console.log("Test Case 1 (User Report):", JSON.stringify(result1, null, 2));

// Test Case 2: Edge Case - Just below thresholds
const result2 = calculateRiskDetails(70, 70, 40000, 95000); // Paid < 50%? 40000/95000 = 42% -> Score = 84
// (70+70+84)/3 = 74.6 -> Low
console.log("Test Case 2 (Edge):", JSON.stringify(result2, null, 2));

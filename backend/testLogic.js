
// Paste the function to test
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
        riskLevel: risk,
        riskScore: Math.round(combinedPercentage),
        details: { attendanceScore, academicScore, feesScore, combinedPercentage }
    };
};

// Test Cases
const runTest = (name, inputs, expected) => {
    const result = calculateRiskDetails(inputs.attendance, inputs.marks, inputs.feesPaid, inputs.feesTotal);
    console.log(`Test: ${name}`);
    console.log(`Inputs:`, inputs);
    console.log(`Result:`, result);

    const levelMatch = result.riskLevel === expected.level;
    const scoreMatch = Math.abs(result.riskScore - expected.score) <= 1; // Allow rounding diff

    if (levelMatch && scoreMatch) {
        console.log("PASS ✅\n");
    } else {
        console.log(`FAIL ❌ - Expected Level: ${expected.level}, Score: ${expected.score}\n`);
    }
};

// 1. Safe Zone
// Att: 80, Marks: 80, Fees: Paid Full (100% -> Score 100)
// Combined: (80+80+100)/3 = 86.6 -> 87 -> Safe
runTest("Safe Student",
    { attendance: 80, marks: 80, feesPaid: 95000, feesTotal: 95000 },
    { level: 'Safe', score: 87 }
);

// 2. Low Risk Zone (50 - 74)
// Att: 50, Marks: 50, Fees: Paid Full (100% -> Score 100)
// Combined: (50+50+100)/3 = 66.6 -> 67 -> Low Risk
runTest("Low Risk Student",
    { attendance: 50, marks: 50, feesPaid: 95000, feesTotal: 95000 },
    { level: 'Low', score: 67 }
);

// 3. Medium Risk Zone (25 - 49)
// Att: 30, Marks: 30, Fees: Paid Half (50% -> Score 100) -> Wait, 50% / 50 * 100 = 100 score.
// If fees 25% -> 25/50 * 100 = 50 score.
// Let's try Att: 20, Marks: 20, Fees Paid 0 (Score 0)
// Combined: (20+20+0)/3 = 13.3 -> High Risk.
// Needs to be 25-49.
// Att: 30, Marks: 30, Fees Paid 25% (Score 50)
// Combined: (30+30+50)/3 = 36.6 -> 37 -> Medium Risk
runTest("Medium Risk Student",
    { attendance: 30, marks: 30, feesPaid: 23750, feesTotal: 95000 }, // 23750 is 25%
    { level: 'Medium', score: 37 }
);

// 4. High Risk Zone (< 25)
// Att: 10, Marks: 10, Fees 0
// Combined: (10+10+0)/3 = 6.6 -> 7 -> High Risk
runTest("High Risk Student",
    { attendance: 10, marks: 10, feesPaid: 0, feesTotal: 95000 },
    { level: 'High', score: 7 }
);

// 5. User Specific logic check: Fees capping
// Fees Paid 100% -> Score 100
// Fees Paid 60% -> Score (60/50)*100 = 120 -> Capped at 100
runTest("Fees Capping Check",
    { attendance: 0, marks: 0, feesPaid: 57000, feesTotal: 95000 }, // 60% paid
    { level: 'Medium', score: 33 } // (0+0+100)/3 = 33.3 -> Medium
);

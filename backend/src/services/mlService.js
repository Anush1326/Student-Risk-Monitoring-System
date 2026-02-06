const { spawn } = require('child_process');
const path = require('path');

const predictRisk = (studentData) => {
    return new Promise((resolve, reject) => {
        const pythonScript = path.join(__dirname, '../../ml/predict.py');
        const pythonProcess = spawn('python', [pythonScript]);

        let dataString = '';
        let errorString = '';

        // Write data to stdin
        pythonProcess.stdin.write(JSON.stringify(studentData));
        pythonProcess.stdin.end();

        pythonProcess.stdout.on('data', (data) => {
            dataString += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorString += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                console.error(`Python script exited with code ${code}: ${errorString}`);
                // Fallback to null or reject? Let's resolve with null to handle gracefully
                resolve(null);
            } else {
                try {
                    const result = JSON.parse(dataString);
                    if (result.error) {
                        console.error('Python Prediction Error:', result.error);
                        resolve(null);
                    } else {
                        const safeOverride = (studentData.attendance > 90 && studentData.marks > 75 && studentData.feesPending === 0);
                        if (safeOverride) {
                            result.riskLevel = 'Safe';
                            result.probability = 0.0;
                        }
                        resolve(result);
                    }
                } catch (err) {
                    console.error('Failed to parse Python output:', err, dataString);
                    resolve(null);
                }
            }
        });
    });
};

module.exports = {
    predictRisk
};

const mongoose = require('mongoose');

const AlertSchema = new mongoose.Schema({
    studentId: {
        type: String, // SQL ID reference
        required: true
    },
    riskLevel: {
        type: String,
        enum: ['High', 'Medium', 'Low', 'Safe'],
        default: 'Safe'
    },
    message: String,
    status: {
        type: String,
        enum: ['Active', 'Resolved', 'Ignored'],
        default: 'Active'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Alert', AlertSchema);

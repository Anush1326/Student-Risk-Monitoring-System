const mongoose = require('mongoose');

const LogSchema = new mongoose.Schema({
    userId: {
        type: String, // Can store SQL ID here
        required: false
    },
    action: {
        type: String,
        required: true
    },
    details: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    ip: {
        type: String
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Log', LogSchema);

const express = require('express');
const router = express.Router();
const { getSubjectMarks, updateMarks, getStudentMarks } = require('../controllers/markController');
const { authorizeRole } = require('../middleware/authMiddleware'); // Assuming this exists

// Get marks for a subject (Admin, Staff, Faculty)
router.get('/subject/:subjectId', authorizeRole(['admin', 'staff', 'faculty']), getSubjectMarks);

// Update marks (Admin, Staff, Faculty)
router.post('/update', authorizeRole(['admin', 'staff', 'faculty']), updateMarks);

// Get student's own marks (or admin/staff view)
router.get('/student/:studentId', authorizeRole(['admin', 'staff', 'faculty', 'student']), getStudentMarks);

module.exports = router;

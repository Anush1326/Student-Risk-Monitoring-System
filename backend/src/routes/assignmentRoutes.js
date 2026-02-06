const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.post('/', assignmentController.createAssignment); // Faculty
router.get('/', assignmentController.getMyAssignments); // My Assignments
router.get('/subject/:subjectId', assignmentController.getAssignments); // Assignments by Subject
router.post('/:id/submit', assignmentController.submitAssignment); // Student
router.post('/submission/:submissionId/grade', assignmentController.gradeSubmission); // Faculty

module.exports = router;

const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Protect all routes
router.use(authenticateToken);

router.post('/', subjectController.createSubject); // Admin
router.get('/', subjectController.getAllSubjects); // Admin
router.post('/assign', subjectController.assignFaculty); // Admin
router.get('/my', subjectController.getMySubjects); // Student/Faculty
router.post('/enroll', subjectController.enrollStudent); // Admin
router.put('/:id', subjectController.updateSubject); // Admin

module.exports = router;

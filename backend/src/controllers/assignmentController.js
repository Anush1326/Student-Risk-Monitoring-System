const { Assignment, Submission, Subject } = require('../models/sql');

// Create Assignment (Faculty)
const createAssignment = async (req, res) => {
    try {
        const { subjectId, title, description, dueDate, fileUrl } = req.body;
        const assignment = await Assignment.create({
            subjectId,
            facultyId: req.user.id,
            title,
            description,
            dueDate,
            fileUrl
        });
        res.status(201).json({ success: true, message: 'Assignment created', data: assignment });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error creating assignment' });
    }
};

// Get Assignments by Subject
const getAssignments = async (req, res) => {
    const { subjectId } = req.params;
    try {
        const assignments = await Assignment.findAll({ where: { subjectId } });
        res.json({ success: true, data: assignments });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching assignments' });
    }
};

// Submit Assignment (Student)
const submitAssignment = async (req, res) => {
    const { id } = req.params; // Assignment ID
    const { fileUrl } = req.body;
    try {
        const submission = await Submission.create({
            assignmentId: id,
            studentId: req.user.id,
            fileUrl
        });
        res.status(201).json({ success: true, message: 'Assignment submitted', data: submission });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error submitting assignment' });
    }
};

// Grade Submission (Faculty)
const gradeSubmission = async (req, res) => {
    const { submissionId } = req.params;
    const { grade, comments } = req.body;
    try {
        const submission = await Submission.findByPk(submissionId);
        if (!submission) return res.status(404).json({ message: 'Submission not found' });

        submission.grade = grade;
        submission.comments = comments;
        await submission.save();

        res.json({ success: true, message: 'Submission graded' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error grading submission' });
    }
};

// Get My Assignments (Student/Faculty)
const getMyAssignments = async (req, res) => {
    const userId = req.user.id;
    const role = req.user.role;
    console.log('getMyAssignments called. User:', req.user); // DEBUG LOG

    try {
        let assignments = [];
        const { Enrollment, Subject } = require('../models/sql'); // Lazy load to avoid circular deps if any

        if (role === 'student') {
            // 1. Get enrolled subjects
            const enrollments = await Enrollment.findAll({ where: { studentId: userId } });
            const subjectIds = enrollments.map(e => e.subjectId);

            if (subjectIds.length > 0) {
                // 2. Get assignments for those subjects
                assignments = await Assignment.findAll({
                    where: { subjectId: subjectIds },
                    include: [{ model: Subject, as: 'subject', attributes: ['name', 'code'] }]
                });
            }
        } else if (role === 'faculty' || role === 'staff') {
            // Get assignments created by this faculty
            assignments = await Assignment.findAll({
                where: { facultyId: userId },
                include: [{ model: Subject, as: 'subject', attributes: ['name', 'code'] }]
            });
        }
        res.json({ success: true, data: assignments });
    } catch (err) {
        console.error('Error in getMyAssignments:', err);
        res.status(500).json({ success: false, message: 'Error fetching assignments', error: err.message });
    }
};

module.exports = {
    createAssignment,
    getAssignments,
    submitAssignment,
    gradeSubmission,
    getMyAssignments
};

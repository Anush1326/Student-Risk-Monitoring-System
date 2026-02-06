const { Subject, FacultySubject, Enrollment, User, AcademicRecord } = require('../models/sql');

// Create Subject (Admin)
const createSubject = async (req, res) => {
    try {
        const subject = await Subject.create(req.body);

        // Auto-enroll matching students
        if (subject.department && subject.year) {
            const matchingStudents = await AcademicRecord.findAll({
                where: {
                    department: subject.department,
                    studentClass: subject.year
                }
            });

            if (matchingStudents.length > 0) {
                const enrollmentData = matchingStudents.map(student => ({
                    studentId: student.userId,
                    subjectId: subject.id,
                    academicYear: '2025-2026' // Default academic year
                }));
                await Enrollment.bulkCreate(enrollmentData);
            }
        }

        // Assign Faculty if provided
        if (req.body.facultyId) {
            await FacultySubject.create({
                facultyId: req.body.facultyId,
                subjectId: subject.id,
                section: 'A' // Default section
            });
        }

        res.status(201).json({ success: true, message: 'Subject created and students enrolled', data: subject });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error creating subject', error: err.message });
    }
};

// Get All Subjects (Admin)
const getAllSubjects = async (req, res) => {
    try {
        const subjects = await Subject.findAll();
        res.json({ success: true, data: subjects });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error fetching subjects' });
    }
};

// Assign Faculty to Subject (Admin)
const assignFaculty = async (req, res) => {
    const { facultyId, subjectId, section } = req.body;
    try {
        const assignment = await FacultySubject.create({ facultyId, subjectId, section });
        res.status(201).json({ success: true, message: 'Faculty assigned successfully', data: assignment });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error assigning faculty' });
    }
};

const { Mark } = require('../models/sql');

// Get My Subjects (Student/Faculty)
const getMySubjects = async (req, res) => {
    const userId = req.user.id;
    const role = req.user.role;

    try {
        let subjects;
        if (role === 'student') {
            const user = await User.findByPk(userId, {
                include: [{
                    model: Subject,
                    as: 'enrolledSubjects',
                    include: [{
                        model: Mark,
                        as: 'subjectMarks',
                        required: false,
                        where: { studentId: userId, examType: 'Final' } // Only fetch marks for THIS student
                    }]
                }]
            });
            subjects = user.enrolledSubjects;
        } else if (role === 'admin' || role === 'staff' || role === 'faculty') {
            const user = await User.findByPk(userId, {
                include: [{ model: Subject, as: 'assignedSubjects' }]
            });
            subjects = user.assignedSubjects;
        }
        res.json({ success: true, data: subjects });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error fetching subjects' });
    }
};

// Enroll Student (Admin/Auto)
const enrollStudent = async (req, res) => {
    const { studentId, subjectId, academicYear } = req.body;
    try {
        const enrollment = await Enrollment.create({ studentId, subjectId, academicYear });
        res.status(201).json({ success: true, message: 'Student enrolled', data: enrollment });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error enrolling student' });
    }
};

// Update Subject (Admin)
const updateSubject = async (req, res) => {
    const { id } = req.params;
    try {
        const subject = await Subject.findByPk(id);
        if (!subject) {
            return res.status(404).json({ success: false, message: 'Subject not found' });
        }
        await subject.update(req.body);
        res.json({ success: true, message: 'Subject updated successfully', data: subject });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Error updating subject', error: err.message });
    }
};

module.exports = {
    createSubject,
    getAllSubjects,
    assignFaculty,
    getMySubjects,
    enrollStudent,
    updateSubject
};

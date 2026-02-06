const { User, Subject, Mark, Enrollment, AcademicRecord } = require('../models/sql');
const { sequelize } = require('../config/db');

// Get marks for a specific subject (filtered by optional year/dept if needed, but mostly by subjectId)
const getSubjectMarks = async (req, res) => {
    const { subjectId } = req.params;
    try {
        // 1. Find the subject to verify it exists
        const subject = await Subject.findByPk(subjectId);
        if (!subject) return res.status(404).json({ message: 'Subject not found' });

        // 2. Find all students enrolled in this subject
        const enrollments = await Enrollment.findAll({
            where: { subjectId },
            include: [{
                model: User,
                as: 'student',
                attributes: ['id', 'name', 'rollNumber']
            }]
        });

        // 3. Fetch existing marks for this subject
        const marks = await Mark.findAll({
            where: { subjectId }
        });

        // 4. Merge data
        // We want a list of students with their current marks (if any)
        const data = enrollments.map(enrollment => {
            const student = enrollment.student;
            if (!student) return null;

            const studentMarks = marks.filter(m => m.studentId === student.id);
            // Group by exam type or just return array
            return {
                studentId: student.id,
                name: student.name,
                rollNumber: student.rollNumber,
                marks: studentMarks
            };
        }).filter(Boolean);

        res.json({ success: true, data });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching marks' });
    }
};

// Batch update marks
const updateMarks = async (req, res) => {
    const { subjectId, updates, examType, totalMax } = req.body;
    // updates: [{ studentId: 1, score: 85 }, ...]

    if (!updates || !Array.isArray(updates)) {
        return res.status(400).json({ message: 'Invalid updates data' });
    }

    const t = await sequelize.transaction();

    try {
        for (const update of updates) {
            const { studentId, score } = update;

            // Upsert Mark
            const [mark, created] = await Mark.findOrCreate({
                where: {
                    studentId,
                    subjectId,
                    examType
                },
                defaults: {
                    score,
                    totalMax: totalMax || 100
                },
                transaction: t
            });

            if (!created) {
                mark.score = score;
                if (totalMax) mark.totalMax = totalMax;
                await mark.save({ transaction: t });
            }

            // Optional: Trigger Risk Calculation Update here if needed (omitted for now)
        }

        await t.commit();
        res.json({ success: true, message: 'Marks updated successfully' });
    } catch (err) {
        await t.rollback();
        console.error(err);
        res.status(500).json({ message: 'Error updating marks' });
    }
};

// Get all marks for a student
const getStudentMarks = async (req, res) => {
    const { studentId } = req.params;
    try {
        // Fetch specific student's marks with Subject details
        const marks = await Mark.findAll({
            where: { studentId },
            include: [{
                model: Subject,
                attributes: ['id', 'name', 'code', 'credits']
            }]
        });

        // Group by Subject
        const grouped = {};
        marks.forEach(m => {
            if (!grouped[m.subjectId]) {
                grouped[m.subjectId] = {
                    subject: m.Subject,
                    marks: []
                };
            }
            grouped[m.subjectId].marks.push({
                examType: m.examType,
                score: m.score,
                total: m.totalMax
            });
        });

        res.json({ success: true, data: Object.values(grouped) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching student marks' });
    }
};

module.exports = {
    getSubjectMarks,
    updateMarks,
    getStudentMarks
};

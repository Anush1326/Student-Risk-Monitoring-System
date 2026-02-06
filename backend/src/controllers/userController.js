const fs = require('fs');
const bcrypt = require('bcryptjs');
const csv = require('csv-parser');
const { sequelize, Op } = require('../config/db');
const { User, AcademicRecord, FacultySubject, Subject, DailyAttendance, Enrollment } = require('../models/sql');
const Log = require('../models/nosql/Log');
const Alert = require('../models/nosql/Alert');

const { notifyRiskAlert } = require('../services/notificationService'); // Pre-import
const { predictRisk } = require('../services/mlService');

// Helper to format student object for frontend
const formatStudent = (user) => {
    const record = user.academic || {};
    const daily = user.dailyAttendance && user.dailyAttendance.length > 0 ? user.dailyAttendance[0] : null;

    return {
        id: user.id,
        name: user.name,
        email: user.email,
        rollNo: user.rollNumber,
        department: record.department || user.department || 'General',
        studentClass: record.studentClass || user.studentClass || 'Year 1',
        role: user.role,
        marks: record.marks_avg || 0,
        todayAttendance: daily ? daily.periods : null,
        attendance: {
            present: record.attendance_present || 0,
            absent: (record.attendance_total - record.attendance_present - (record.attendance_onDuty || 0)) || 0,
            total: record.attendance_total || 0,
            percentage: record.percentage || 0
        },
        fees: {
            paid: record.fees_paid || 0,
            pending: record.fees_pending || 0,
            total: record.fees_total || 0
        },
        feesPending: record.fees_pending || 0,
        riskProfile: {
            level: record.risk_level || 'Safe',
            score: record.risk_score || 0
        }
    };
};

// Helper: Calculate Risk Level Sync
// Helper: Calculate Risk Level Sync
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

    console.log(`Risk Calc Inputs: Attendance=${percentage}, Marks=${marks}, Paid=${feesPaid}, Total=${feesTotal}`);
    console.log(`Risk Calc Scores: Att=${attendanceScore}, Acad=${academicScore}, Fees=${feesScore}, Combined=${combinedPercentage}`);
    return {
        riskLevel: risk,
        riskScore: Math.round(combinedPercentage)
    };
};

const getStudents = async (req, res) => {
    try {
        const todayStr = new Date().toISOString().split('T')[0];
        const students = await User.findAll({
            where: { role: 'student' },
            include: [
                { model: AcademicRecord, as: 'academic' },
                {
                    model: DailyAttendance,
                    as: 'dailyAttendance',
                    required: false,
                    where: { date: todayStr }
                }
            ]
        });

        const safeStudents = students.map(formatStudent);
        res.json(safeStudents);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching students' });
    }
};

const getFacultyStudents = async (req, res) => {
    try {
        const facultyId = req.user.id;

        // 1. Get subjects assigned to this faculty
        const subjects = await FacultySubject.findAll({
            where: { facultyId },
            include: [{ model: Subject }]
        });

        if (!subjects.length) {
            return res.json([]);
        }

        // 2. Extract unique departments and years/classes
        const criteria = subjects.map(fs => ({
            department: fs.Subject.department,
            studentClass: fs.Subject.year // Assuming 'year' maps to 'studentClass' like 'Year 1'
        }));

        // 3. Build query for students matching these criteria
        const whereClause = {
            role: 'student',
            [Op.or]: criteria.map(c => ({
                department: c.department,
                studentClass: c.studentClass
            }))
        };

        const todayStr = new Date().toISOString().split('T')[0];
        const students = await User.findAll({
            where: whereClause,
            include: [
                { model: AcademicRecord, as: 'academic' },
                {
                    model: DailyAttendance,
                    as: 'dailyAttendance',
                    required: false,
                    where: { date: todayStr }
                }
            ]
        });

        const safeStudents = students.map(formatStudent);
        res.json(safeStudents);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching faculty students' });
    }
};

const getUsers = async (req, res) => {
    try {
        const { role } = req.query;
        const whereClause = role ? { role } : {};

        const users = await User.findAll({
            where: whereClause,
            attributes: ['id', 'name', 'email', 'rollNumber', 'role', 'createdAt']
        });
        res.json(users);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error fetching users' });
    }
};

const updateAttendance = async (req, res) => {
    // Expect: { studentId, periods: [bool, bool, ...] } OR { attendance: [{ studentId, periods: [...] }] }
    // To maintain compatibility with frontend batch calls, we'll support both or standardize on 'attendance' array
    const { attendance } = req.body;

    if (!attendance || !Array.isArray(attendance)) {
        return res.status(400).json({ message: 'Invalid data' });
    }

    // Time window logic deferred/disabled for now as per previous context, but we track 'date'
    const todayStr = new Date().toISOString().split('T')[0];

    const t = await sequelize.transaction();

    try {
        let updatedCount = 0;

        for (const update of attendance) {
            const { studentId, periods } = update;
            if (!periods || !Array.isArray(periods)) continue;

            // 1. Upsert DailyAttendance
            let dailyRecord = await DailyAttendance.findOne({
                where: { userId: studentId, date: todayStr },
                transaction: t
            });

            let oldPresentCount = 0;
            let existed = !!dailyRecord;

            if (dailyRecord) {
                // Calculate old present hours (count of 1s/true)
                oldPresentCount = (dailyRecord.periods || []).filter(p => p).length;

                // Update periods
                dailyRecord.periods = periods;
                await dailyRecord.save({ transaction: t });
            } else {
                dailyRecord = await DailyAttendance.create({
                    userId: studentId,
                    date: todayStr,
                    periods: periods
                }, { transaction: t });
            }

            // 2. Calculate New Present Count
            const newPresentCount = periods.filter(p => p).length;
            const deltaPresent = newPresentCount - oldPresentCount;

            // 3. Update AcademicRecord
            let record = await AcademicRecord.findOne({ where: { userId: studentId }, transaction: t });
            if (!record) {
                record = await AcademicRecord.create({ userId: studentId }, { transaction: t });
            }

            // Update Total Hours (Assume 8 hours per day added ONCE when first record created for day)
            // If it didn't exist before, we add 8 hours to the total denominator.
            if (!existed) {
                record.attendance_total = (record.attendance_total || 0) + 8;
            }

            // Update Present Hours
            record.attendance_present = Math.max(0, (record.attendance_present || 0) + deltaPresent);

            // Recalculate %
            if (record.attendance_total > 0) {
                record.percentage = parseFloat(((record.attendance_present / record.attendance_total) * 100).toFixed(1));
            }

            // Recalculate Risk
            const riskDetails = calculateRiskDetails(
                record.percentage,
                record.marks_avg,
                record.fees_paid,
                record.fees_total
            );

            record.risk_level = riskDetails.riskLevel;
            record.risk_score = riskDetails.riskScore;
            record.last_attendance_date = todayStr;

            await record.save({ transaction: t });
            updatedCount++;
        }

        await t.commit();
        res.json({ message: `Attendance updated for ${updatedCount} students`, success: true });
    } catch (err) {
        if (t) await t.rollback();
        console.error(err);
        res.status(500).json({ message: 'Error updating attendance' });
    }
};

const batchUpdateUsers = async (req, res) => {
    const { updates } = req.body;

    if (!updates || !Array.isArray(updates)) {
        return res.status(400).json({ message: 'Invalid data' });
    }

    try {
        let updatedCount = 0;

        for (const update of updates) {
            const record = await AcademicRecord.findOne({ where: { userId: update.studentId } });
            if (!record) continue;

            let changed = false;

            // Update Attendance
            if (update.attendanceStatus) {
                const now = new Date();
                const todayStr = now.toISOString().split('T')[0];
                const hour = now.getHours();
                const minute = now.getMinutes();
                const isWithinTimeWindow = (hour === 8 && minute >= 0 && minute <= 10);

                if (!isWithinTimeWindow) {
                    console.log(`Skipping attendance for ${update.studentId}: Outside time window.`);
                } else if (record.last_attendance_date === todayStr) {
                    console.log(`Skipping attendance for ${update.studentId}: Already marked today.`);
                } else {
                    record.attendance_total += 1;
                    if (update.attendanceStatus === 'present') record.attendance_present += 1;
                    record.last_attendance_date = todayStr;

                    if (record.attendance_total > 0) {
                        record.percentage = parseFloat(((record.attendance_present / record.attendance_total) * 100).toFixed(1));
                    }
                    changed = true;
                }
            }

            // Update Marks
            if (update.marks !== undefined && update.marks !== '') {
                record.marks_avg = parseFloat(update.marks);
                changed = true;
            }

            // Update Fees
            if (update.feesPending !== undefined && update.feesPending !== '') {
                record.fees_pending = parseFloat(update.feesPending);

                // Auto-calculate paid
                const total = parseFloat(record.fees_total) || 95000;
                record.fees_paid = Math.max(0, total - record.fees_pending);

                changed = true;
            }

            if (changed) {
                // Recalculate Risk - Use New Formula
                const riskDetails = calculateRiskDetails(
                    record.percentage,
                    record.marks_avg,
                    record.fees_paid,
                    record.fees_total
                );

                record.risk_level = riskDetails.riskLevel;
                record.risk_score = riskDetails.riskScore;

                await record.save();
                updatedCount++;

                // Trigger Alert if High Risk
                if (record.risk_level === 'High') {
                    Alert.create({
                        studentId: update.studentId,
                        riskLevel: 'High',
                        message: 'Student flagged as High Risk after update'
                    });
                }
            }
        }

        res.json({ message: `Updated ${updatedCount} records`, success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error updating records' });
    }
};

const importStudents = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    const results = [];
    fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', async () => {
            fs.unlinkSync(req.file.path);

            let added = 0;
            const errors = [];

            for (const row of results) {
                try {
                    // Check duplicate (Roll No)
                    const existing = await User.findOne({
                        where: { rollNumber: row.rollNo }
                    });

                    if (existing) {
                        errors.push({ row, message: 'Duplicate email or roll number' });
                        continue;
                    }

                    const hashedPassword = await bcrypt.hash('12345', 10);

                    const user = await User.create({
                        name: row.name,
                        // email: row.email, // Removed
                        password: hashedPassword,
                        role: 'student',
                        rollNumber: row.rollNo
                    });

                    const attendanceVal = parseFloat((row.attendance || '').toString().replace(/[^0-9.]/g, '')) || 0;
                    const marksVal = parseFloat((row.marks || '').toString().replace(/[^0-9.]/g, '')) || 0;
                    const feesPendingVal = parseFloat((row.feesPending || '').toString().replace(/[^0-9.]/g, '')) || 0;
                    const feesPaidVal = Math.max(0, 95000 - feesPendingVal);

                    await AcademicRecord.create({
                        userId: user.id,
                        department: row.department,
                        studentClass: row.studentClass,
                        attendance_total: 0,
                        attendance_present: 0,
                        percentage: attendanceVal,
                        marks_avg: marksVal,
                        fees_pending: feesPendingVal,
                        fees_paid: feesPaidVal,
                        risk_level: calculateRiskDetails(attendanceVal, marksVal, feesPaidVal, 95000).riskLevel,
                        risk_score: calculateRiskDetails(attendanceVal, marksVal, feesPaidVal, 95000).riskScore
                    });

                    added++;
                } catch (err) {
                    console.error('Import error row:', row, err);
                    errors.push({ row, message: 'Import failed' });
                }
            }

            res.json({
                success: true,
                message: `Imported ${added} students.`,
                errors: errors.length > 0 ? errors : undefined
            });
        });
};

const createStudent = async (req, res) => {
    const { name, password, rollNo, department, studentClass, presentHours, absentHours, marks, feesPending } = req.body;

    try {
        const existing = await User.findOne({
            where: { rollNumber: rollNo }
        });

        if (existing) {
            return res.status(400).json({ message: 'Email or Roll Number already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            // email, // Removed
            password: hashedPassword,
            role: 'student',
            rollNumber: rollNo
        });

        const present = parseFloat(presentHours) || 0;
        const absent = parseFloat(absentHours) || 0;
        const total = present + absent;
        const percentage = total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0;

        await AcademicRecord.create({
            userId: user.id,
            department: department || 'General',
            studentClass: studentClass || 'Year 1',
            attendance_total: total,
            attendance_present: present,
            percentage: percentage,
            marks_avg: parseFloat((marks || '').toString().replace(/[^0-9.]/g, '')) || 0,
            fees_pending: parseFloat((feesPending || '').toString().replace(/[^0-9.]/g, '')) || 0,
            fees_paid: Math.max(0, 95000 - (parseFloat((feesPending || '').toString().replace(/[^0-9.]/g, '')) || 0)),
            risk_level: calculateRiskDetails(percentage, parseFloat((marks || '').toString().replace(/[^0-9.]/g, '')) || 0, Math.max(0, 95000 - (parseFloat((feesPending || '').toString().replace(/[^0-9.]/g, '')) || 0)), 95000).riskLevel,
            risk_score: calculateRiskDetails(percentage, parseFloat((marks || '').toString().replace(/[^0-9.]/g, '')) || 0, Math.max(0, 95000 - (parseFloat((feesPending || '').toString().replace(/[^0-9.]/g, '')) || 0)), 95000).riskScore
        });

        // --- Auto-Enroll in Subjects ---
        // Find all subjects matching Department and Class
        const matchingSubjects = await Subject.findAll({
            where: {
                department: department || 'General',
                year: studentClass || 'Year 1'
            }
        });

        if (matchingSubjects.length > 0) {
            const enrollments = matchingSubjects.map(sub => ({
                studentId: user.id,
                subjectId: sub.id,
                academicYear: '2025-2026' // Default for now
            }));
            await Enrollment.bulkCreate(enrollments);
            console.log(`Auto-enrolled student ${user.id} in ${enrollments.length} subjects.`);
        }

        res.status(201).json({ message: 'Student created successfully', success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error creating student' });
    }
};

const addUser = async (req, res) => {
    const { name, password, rollNo, role, department, studentClass, semester, presentHours, absentHours, marks, feesPending } = req.body;

    try {
        const existing = await User.findOne({
            where: { rollNumber: rollNo }
        });

        if (existing) {
            return res.status(400).json({ message: 'Email or Roll Number already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            // email, // Removed
            password: hashedPassword,
            role: role || 'student',
            rollNumber: rollNo
        });

        if (newUser.role === 'student') {
            const present = parseFloat(presentHours) || 0;
            const absent = parseFloat(absentHours) || 0;
            const total = present + absent;
            const percentage = total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0;

            await AcademicRecord.create({
                userId: newUser.id,
                department: department || 'General',
                studentClass: studentClass || 'Year 1',
                semester: semester || 'Sem 1',
                attendance_total: total,
                attendance_present: present,
                percentage: percentage,
                marks_avg: parseFloat((marks || '').toString().replace(/[^0-9.]/g, '')) || 0,
                fees_pending: parseFloat((feesPending || '').toString().replace(/[^0-9.]/g, '')) || 0,
                fees_paid: Math.max(0, 95000 - (parseFloat((feesPending || '').toString().replace(/[^0-9.]/g, '')) || 0)),
                risk_level: calculateRiskDetails(percentage, parseFloat((marks || '').toString().replace(/[^0-9.]/g, '')) || 0, Math.max(0, 95000 - (parseFloat((feesPending || '').toString().replace(/[^0-9.]/g, '')) || 0)), 95000).riskLevel,
                risk_score: calculateRiskDetails(percentage, parseFloat((marks || '').toString().replace(/[^0-9.]/g, '')) || 0, Math.max(0, 95000 - (parseFloat((feesPending || '').toString().replace(/[^0-9.]/g, '')) || 0)), 95000).riskScore
            });

            // --- Auto-Enroll in Subjects ---
            const matchingSubjects = await Subject.findAll({
                where: {
                    department: department || 'General',
                    year: studentClass || 'Year 1'
                }
            });

            if (matchingSubjects.length > 0) {
                const enrollments = matchingSubjects.map(sub => ({
                    studentId: newUser.id,
                    subjectId: sub.id,
                    academicYear: '2025-2026'
                }));
                await Enrollment.bulkCreate(enrollments);
                console.log(`Auto-enrolled user ${newUser.id} in ${enrollments.length} subjects.`);
            }
        }

        res.status(201).json({ message: 'User created successfully', success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error creating user' });
    }
};

const deleteUser = async (req, res) => {
    const { id } = req.params;
    try {
        const user = await User.findByPk(id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        await AcademicRecord.destroy({ where: { userId: id } });
        await user.destroy();
        res.json({ message: 'User deleted successfully', success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error deleting user' });
    }
};

const updateUser = async (req, res) => {
    const { id } = req.params;
    const { name, department, studentClass, attendance, marks, feesPending } = req.body;

    try {
        const user = await User.findByPk(id, {
            include: [{ model: AcademicRecord, as: 'academic' }]
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (name) user.name = name;
        await user.save();

        let academic = user.academic;
        if (!academic) {
            academic = await AcademicRecord.create({ userId: id });
        }

        if (department) academic.department = department;
        if (studentClass) academic.studentClass = studentClass;

        const newAttendance = attendance !== undefined ? parseFloat(attendance) : (academic.percentage || 0);
        const newMarks = marks !== undefined ? parseFloat(marks) : (academic.marks_avg || 0);
        const newFeesPending = feesPending !== undefined ? parseFloat(feesPending) : (academic.fees_pending || 0);

        academic.percentage = newAttendance;
        academic.marks_avg = newMarks;
        academic.fees_pending = newFeesPending;
        academic.fees_paid = Math.max(0, 95000 - newFeesPending);

        const riskDetails = calculateRiskDetails(
            academic.percentage,
            academic.marks_avg,
            academic.fees_paid,
            95000
        );

        academic.risk_level = riskDetails.riskLevel;
        academic.risk_score = riskDetails.riskScore;

        await academic.save();

        res.json({ message: 'User updated successfully', success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Error updating user' });
    }
};

const sendManualAlert = async (req, res) => {
    const { studentId } = req.body;
    try {
        const user = await User.findByPk(studentId, {
            include: [{ model: AcademicRecord, as: 'academic' }]
        });
        if (!user) return res.status(404).json({ message: 'Student not found' });

        await notifyRiskAlert(user, user.academic?.risk_level || 'Unknown');
        res.json({ success: true, message: 'Alert sent successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to send alert' });
    }
};

module.exports = {
    getStudents,
    getFacultyStudents,
    getUsers,
    updateAttendance,
    batchUpdateUsers,
    importStudents,
    sendManualAlert,
    createStudent,
    addUser,
    deleteUser,
    updateUser
};

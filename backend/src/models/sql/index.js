const User = require('./User');
const AcademicRecord = require('./AcademicRecord');
const Subject = require('./Subject');
const FacultySubject = require('./FacultySubject');
const Enrollment = require('./Enrollment');
const Attendance = require('./Attendance');
const Mark = require('./Mark');
const Assignment = require('./Assignment');
const Submission = require('./Submission');
const Notice = require('./Notice');
const DailyAttendance = require('./DailyAttendance');

// 1. User <-> AcademicRecord (Existing)
User.hasOne(AcademicRecord, { foreignKey: 'userId', as: 'academic' });
AcademicRecord.belongsTo(User, { foreignKey: 'userId' });

// 2. User (Faculty) & Subject (Many-to-Many via FacultySubject)
User.belongsToMany(Subject, { through: FacultySubject, as: 'assignedSubjects', foreignKey: 'facultyId' });
Subject.belongsToMany(User, { through: FacultySubject, as: 'faculties', foreignKey: 'subjectId' });

// 3. User (Student) & Subject (Many-to-Many via Enrollment)
User.belongsToMany(Subject, { through: Enrollment, as: 'enrolledSubjects', foreignKey: 'studentId' });
Subject.belongsToMany(User, { through: Enrollment, as: 'students', foreignKey: 'subjectId' });

// 4. Attendance
// Student has many attendance records
User.hasMany(Attendance, { foreignKey: 'studentId', as: 'attendances' });
Attendance.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
// Subject has many attendance records
Subject.hasMany(Attendance, { foreignKey: 'subjectId', as: 'attendanceRecords' });
Attendance.belongsTo(Subject, { foreignKey: 'subjectId', as: 'subject' });
// Faculty marks attendance
User.hasMany(Attendance, { foreignKey: 'facultyId', as: 'markedAttendances' });
Attendance.belongsTo(User, { foreignKey: 'facultyId', as: 'markedBy' });

// 5. Marks
User.hasMany(Mark, { foreignKey: 'studentId', as: 'marks' });
Mark.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
Subject.hasMany(Mark, { foreignKey: 'subjectId', as: 'subjectMarks' });
Mark.belongsTo(Subject, { foreignKey: 'subjectId', as: 'subject' });

// 6. Assignments
// Subject has many assignments
Subject.hasMany(Assignment, { foreignKey: 'subjectId', as: 'assignments' });
Assignment.belongsTo(Subject, { foreignKey: 'subjectId', as: 'subject' });
// Faculty creates assignments
User.hasMany(Assignment, { foreignKey: 'facultyId', as: 'createdAssignments' });
Assignment.belongsTo(User, { foreignKey: 'facultyId', as: 'createdBy' });

// 7. Submissions
// Assignment has many submissions
Assignment.hasMany(Submission, { foreignKey: 'assignmentId', as: 'submissions' });
Submission.belongsTo(Assignment, { foreignKey: 'assignmentId', as: 'assignment' });
// Student makes submissions
User.hasMany(Submission, { foreignKey: 'studentId', as: 'submissions' });
Submission.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

// 8. Notices
// User posts notices
User.hasMany(Notice, { foreignKey: 'postedBy', as: 'postedNotices' });
Notice.belongsTo(User, { foreignKey: 'postedBy', as: 'author' });

// 9. Daily Attendance
User.hasMany(DailyAttendance, { foreignKey: 'userId', as: 'dailyAttendance' });
DailyAttendance.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
    User,
    AcademicRecord,
    Subject,
    FacultySubject,
    Enrollment,
    Attendance,
    Mark,
    Assignment,
    Submission,
    Notice,
    DailyAttendance
};

import React, { useState, useMemo } from 'react';
import { useStudents } from '../context/StudentContext'; // Changed from direct data import
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
    Users, AlertTriangle, TrendingDown, Search, Filter,
    MoreHorizontal, Download, Plus, X, Bell, Eye, Edit2, Trash2
} from 'lucide-react';
import Sidebar from './Sidebar';
import StudentProfile from './StudentProfile';
import SubjectsManager from './SubjectsManager';
import NoticesManager from './NoticesManager';
import ExamMarksManager from './ExamMarksManager';

const Dashboard = () => {
    const { students, users, addUser, markAttendance, batchUpdateStudents, sendAlert, deleteUser, updateUser } = useStudents();
    const { user } = useAuth();
    const [filterRisk, setFilterRisk] = useState('All');
    const [filterDept, setFilterDept] = useState('All');
    const [filterClass, setFilterClass] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    // Menu and Modal States
    const [activeMenu, setActiveMenu] = useState(null); // student object
    const [menuPos, setMenuPos] = useState({ top: 0, right: 0 });
    const [viewingUser, setViewingUser] = useState(null);
    const [editingUser, setEditingUser] = useState(null);
    const [deletingUser, setDeletingUser] = useState(null);

    const { t } = useLanguage();

    // Edit Mode State (Attendance + Admin Edits)
    const [editMode, setEditMode] = useState(null); // null, 'attendance', 'marks', 'fees'

    // Tracking changes
    const [attendanceUpdates, setAttendanceUpdates] = useState({});
    const [marksUpdates, setMarksUpdates] = useState({});
    const [feesUpdates, setFeesUpdates] = useState({});

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newStudent, setNewStudent] = useState({
        name: '',
        // email: '', // Removed
        password: '',
        rollNo: '',
        role: 'student',
        department: 'CSE',
        studentClass: 'Year 1',
        presentHours: '',
        absentHours: '',
        marks: '',
        feesPending: ''
    });

    const handlePeriodToggle = (studentId, index, currentPeriods) => {
        setAttendanceUpdates(prev => {
            const existing = prev[studentId] || currentPeriods || [false, false, false, false, false, false, false, false];
            // Ensure we have an array of 8 (fill if null/empty)
            const filled = Array.isArray(existing) && existing.length === 8 ? [...existing] : new Array(8).fill(false);

            // Toggle specific index
            filled[index] = !filled[index];
            return { ...prev, [studentId]: filled };
        });
    };

    const handleMarksChange = (studentId, value) => {
        setMarksUpdates(prev => ({ ...prev, [studentId]: value }));
    };

    const handleFeesChange = (studentId, value) => {
        setFeesUpdates(prev => ({ ...prev, [studentId]: value }));
    };

    const submitChanges = async () => {
        if (user.role === 'admin') {
            // Batch update for Admin
            const updates = filteredStudents.map(student => ({
                studentId: student.id,
                attendance: editMode === 'attendance' ? [{ studentId: student.id, periods: attendanceUpdates[student.id] }] : undefined, // Wrap for batch API if needed, or update batch endpoint
                // Actually batch endpoint expects 'attendanceStatus' for simplistic update. 
                // Since we changed to period-wise, we should use the dedicated /attendance endpoint for attendance OR update batch endpoint.
                // Simplest: Admin just uses the same logic as Staff for attendance, but 'batchUpdateStudents' for other fields.

                // If edit mode is attendance, let's use the specific endpoint logic.
                marks: editMode === 'marks' ? marksUpdates[student.id] : undefined,
                feesPending: editMode === 'fees' ? feesUpdates[student.id] : undefined
            }));

            // If Attendance Mode, handle differently since payload structure changed
            if (editMode === 'attendance') {
                const payload = Object.keys(attendanceUpdates).map(studentId => ({
                    studentId: parseInt(studentId),
                    periods: attendanceUpdates[studentId]
                }));
                if (payload.length === 0) return setEditMode(null);

                // Use markAttendance (which calls /attendance) instead of batchUpdate
                const result = await markAttendance(payload);
                if (result.success) {
                    setEditMode(null);
                    setAttendanceUpdates({});
                    alert('Attendance updated successfully');
                } else {
                    alert('Failed to update attendance');
                }
                return;
            }

            // Normal Batch Update for Marks/Fees
            const payload = updates.filter(u => u.marks !== undefined || u.feesPending !== undefined);

            if (payload.length === 0) {
                setEditMode(null);
                return;
            }

            const result = await batchUpdateStudents(payload);
            if (result.success) {
                setEditMode(null);
                setMarksUpdates({});
                setFeesUpdates({});
                alert('Records updated successfully');
            } else {
                alert('Failed to update records');
            }

        } else {
            // Staff Mode (Attendance Only)
            const payload = Object.keys(attendanceUpdates).map(studentId => ({
                studentId: parseInt(studentId),
                periods: attendanceUpdates[studentId]
            }));

            if (payload.length === 0) {
                setEditMode(null);
                return;
            }

            const result = await markAttendance(payload);
            if (result.success) {
                setEditMode(null);
                setAttendanceUpdates({});
            } else {
                alert('Failed to update attendance');
            }
        }
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        const result = await addUser(newStudent);
        if (result.success) {
            setIsModalOpen(false);
            setNewStudent({
                name: '', password: '',
                rollNo: '', role: 'student', department: 'CSE', studentClass: 'Year 1', semester: 'Sem 1',
                presentHours: '', absentHours: '', marks: '', feesPending: ''
            });
        } else {
            alert('Error: ' + result.error);
        }
    };

    const handleInputChange = (e) => {
        setNewStudent({ ...newStudent, [e.target.name]: e.target.value });
    };

    const handleEditChange = (e) => {
        setEditingUser({ ...editingUser, [e.target.name]: e.target.value });
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        const result = await updateUser(editingUser.id, {
            name: editingUser.name,
            // email: editingUser.email, // Removed
            department: editingUser.role === 'student' ? editingUser.department : undefined,
            studentClass: editingUser.role === 'student' ? editingUser.studentClass : undefined,
            attendance: editingUser.role === 'student' ? (editingUser.attendance?.percentage ?? editingUser.attendance) : undefined,
            marks: editingUser.role === 'student' ? editingUser.marks : undefined,
            feesPending: editingUser.role === 'student' ? (editingUser.fees?.pending ?? editingUser.feesPending) : undefined
        });
        if (result.success) {
            setEditingUser(null);
        } else {
            alert('Error: ' + result.error);
        }
    };

    const handleDeleteUser = async (id) => {
        const result = await deleteUser(id);
        if (result.success) {
            setDeletingUser(null);
        } else {
            alert('Error: ' + result.error);
        }
    };

    // Stats Calculation
    const stats = useMemo(() => {
        const calculateAttendance = (s) => (typeof s.attendance === 'object' ? s.attendance.percentage : s.attendance) || 0;
        const calculateFees = (s) => (s.fees ? s.fees.pending : s.feesPending) || 0;

        return {
            total: students.length,
            highRisk: students.filter(s => s.riskProfile.level === 'High').length,
            pendingFees: students.filter(s => calculateFees(s) > 0).length,
            avgAttendance: Math.round(students.reduce((acc, s) => acc + calculateAttendance(s), 0) / (students.length || 1))
        };
    }, [students]);

    const filteredStudents = useMemo(() => {
        return students.filter(student => {
            const matchesRisk = filterRisk === 'All' || student.riskProfile.level === filterRisk;
            const matchesDept = filterDept === 'All' || student.department === filterDept;
            const matchesClass = filterClass === 'All' || student.studentClass === filterClass;
            const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                student.rollNo.toLowerCase().includes(searchTerm.toLowerCase());

            return matchesRisk && matchesDept && matchesClass && matchesSearch;
        });
    }, [students, filterRisk, filterDept, filterClass, searchTerm]);

    return (
        <div className="flex max-w-7xl mx-auto">
            {/* Sidebar for navigation */}
            <div className="flex-shrink-0">
                <Sidebar activeTab={editMode} onTabChange={setEditMode} t={t} role={user?.role} />
            </div>

            {/* Main Content Area */}
            <div className="flex-1 p-6 space-y-6 min-w-0">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white transition-colors">
                                {editMode === 'attendance' ? t('attendance') :
                                    editMode === 'marks' ? t('marks') :
                                        editMode === 'fees' ? 'Pending Fees' :
                                            editMode === 'subjects' ? 'Manage Subjects' :
                                                editMode === 'notices' ? 'Manage Notices' :
                                                    editMode === 'users' ? 'Manage Users' :
                                                        t('dashboard')}
                            </h1>
                            {editMode === 'attendance' && (
                                <div className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-full text-sm font-bold border border-indigo-100 dark:border-indigo-800">
                                    {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                </div>
                            )}
                        </div>
                        <p className="text-gray-500 dark:text-gray-400">
                            {editMode === 'attendance'
                                ? "Time window: 08:00 AM - 08:10 AM"
                                : editMode ? `Manage ${editMode} records` : t('staffInfo')}
                        </p>
                    </div>

                    <div className="flex gap-2">
                        {/* Global Actions (Import/Add) - Visible mainly in Overview or consistent top right */}
                        {editMode === 'users' && user?.role === 'admin' && (
                            <>
                                <input
                                    type="file"
                                    id="csvImport"
                                    accept=".csv"
                                    className="hidden"
                                    onChange={async (e) => {
                                        const file = e.target.files[0];
                                        if (!file) return;

                                        const formData = new FormData();
                                        formData.append('file', file);

                                        try {
                                            const token = localStorage.getItem('srm_token');
                                            const response = await fetch('http://localhost:5000/api/users/import', {
                                                method: 'POST',
                                                headers: {
                                                    'Authorization': `Bearer ${token}`
                                                },
                                                body: formData
                                            });

                                            const data = await response.json();
                                            if (response.ok) {
                                                alert(data.message);
                                                window.location.reload();
                                            } else {
                                                alert('Import failed: ' + data.message);
                                            }
                                        } catch (err) {
                                            console.error(err);
                                            alert('Import failed due to network error');
                                        }
                                        e.target.value = '';
                                    }}
                                />
                                <button
                                    onClick={() => document.getElementById('csvImport').click()}
                                    className="flex items-center px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm transition-colors"
                                >
                                    <Download className="w-4 h-4 mr-2 rotate-180" />
                                    Import CSV
                                </button>

                                <button
                                    onClick={() => setIsModalOpen(true)}
                                    className="flex items-center px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm transition-colors"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add User
                                </button>
                            </>
                        )}

                        {/* Export Button - Always Visible */}
                        <button className="flex items-center px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm transition-colors">
                            <Download className="w-4 h-4 mr-2" />
                            {t('export')}
                        </button>

                        {/* Save Button - Visible Only in Edit Modes */}
                        {editMode && (
                            <button
                                onClick={submitChanges}
                                className="ml-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm flex items-center animate-in fade-in slide-in-from-right-4 duration-300"
                            >
                                <Users className="w-4 h-4 mr-2" />
                                Save {editMode.charAt(0).toUpperCase() + editMode.slice(1)}
                            </button>
                        )}
                    </div>
                </div>



                {/* New ERP Managers */}
                {editMode === 'subjects' && <SubjectsManager />}
                {editMode === 'notices' && <NoticesManager />}

                {editMode === 'users' && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 dark:text-gray-400 font-semibold">
                                        <th className="px-6 py-4">Name</th>
                                        <th className="px-6 py-4">Roll Number</th>
                                        <th className="px-6 py-4">Role</th>
                                        <th className="px-6 py-4">Created At</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {users.length > 0 ? (
                                        users.map((u) => (
                                            <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{u.name}</td>
                                                <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{u.rollNumber || 'N/A'}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                                                        u.role === 'staff' || u.role === 'faculty' ? 'bg-blue-100 text-blue-700' :
                                                            'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {u.role}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-gray-500 dark:text-gray-400 text-sm">
                                                    {new Date(u.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => setEditingUser(u)}
                                                            className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 hover:text-indigo-600 transition-colors"
                                                            title="Edit User"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        {u.id !== user.id && (
                                                            <button
                                                                onClick={() => setDeletingUser(u)}
                                                                className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 hover:text-red-600 transition-colors"
                                                                title="Delete User"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                                No users found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Dashboard Overview - Only show when NOT in a Manager mode */}
                {
                    !['subjects', 'notices', 'users'].includes(editMode) && (
                        <>
                            {/* Stats Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <StatsCard
                                    title={t('totalStudents')}
                                    value={stats.total}
                                    icon={Users}
                                    color="bg-indigo-500"
                                />
                                <StatsCard
                                    title={t('highRisk')}
                                    value={stats.highRisk}
                                    icon={AlertTriangle}
                                    color="bg-red-500"
                                />
                                <StatsCard
                                    title={t('feeDefaulters')}
                                    value={stats.pendingFees}
                                    icon={TrendingDown}
                                    color="bg-amber-500"
                                />
                                <StatsCard
                                    title={t('avgAttendance')}
                                    value={`${stats.avgAttendance}%`}
                                    icon={Users}
                                    color="bg-emerald-500"
                                />
                            </div>

                            {/* Filters and Search */}
                            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex flex-col xl:flex-row gap-4 justify-between items-center transition-colors">
                                <div className="relative w-full xl:w-96">
                                    <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder={t('searchPlaceholder')}
                                        className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-gray-400"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                                <div className="flex flex-col sm:flex-row gap-2 w-full xl:w-auto flex-wrap justify-end">
                                    {/* Department Filter */}
                                    <select
                                        value={filterDept}
                                        onChange={(e) => setFilterDept(e.target.value)}
                                        className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                    >
                                        <option value="All">All Departments</option>
                                        <option value="CSE">CSE</option>
                                        <option value="ECE">ECE</option>
                                        <option value="MECH">MECH</option>
                                        <option value="CIVIL">CIVIL</option>
                                    </select>

                                    {/* Class Filter */}
                                    <select
                                        value={filterClass}
                                        onChange={(e) => setFilterClass(e.target.value)}
                                        className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                    >
                                        <option value="All">All Classes</option>
                                        <option value="Year 1">Year 1</option>
                                        <option value="Year 2">Year 2</option>
                                        <option value="Year 3">Year 3</option>
                                        <option value="Year 4">Year 4</option>
                                    </select>

                                    {/* Risk Filter Keys */}
                                    <div className="flex gap-2 bg-gray-100 dark:bg-gray-700/50 p-1 rounded-lg">
                                        {['All', 'High', 'Medium', 'Low'].map((risk) => (
                                            <button
                                                key={risk}
                                                onClick={() => setFilterRisk(risk)}
                                                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${filterRisk === risk
                                                    ? 'bg-white dark:bg-gray-600 text-indigo-700 dark:text-indigo-300 shadow-sm'
                                                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                                    }`}
                                            >
                                                {t(risk.toLowerCase()) || risk}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Students Table */}
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 dark:text-gray-400 font-semibold">
                                                <th className="px-6 py-4">Name</th>
                                                <th className="px-6 py-4">Roll No</th>
                                                <th className="px-6 py-4">Dept</th>
                                                <th className="px-6 py-4">Class</th>

                                                {(!editMode || editMode === 'attendance') && (
                                                    <th className="px-6 py-4">{editMode === 'attendance' ? 'Status' : t('attendance')}</th>
                                                )}

                                                {(!editMode || editMode === 'marks') && (
                                                    <th className="px-6 py-4">{t('marks')}</th>
                                                )}

                                                {(!editMode || editMode === 'fees') && (
                                                    <th className="px-6 py-4">Pending Fees</th>
                                                )}

                                                {!editMode && (
                                                    <th className="px-6 py-4">{t('risk')}</th>
                                                )}

                                                <th className="px-6 py-4 text-right"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                            {filteredStudents.length > 0 ? (
                                                filteredStudents.map((student) => (
                                                    <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group">
                                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{student.name}</td>
                                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{student.rollNo}</td>
                                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{student.department}</td>
                                                        <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{student.studentClass}</td>

                                                        {(!editMode || editMode === 'attendance') && (
                                                            <td className="px-6 py-4">
                                                                {editMode === 'attendance' ? (
                                                                    <div className="flex flex-col gap-2">
                                                                        <div className="flex gap-1 justify-between bg-gray-100 dark:bg-gray-700/50 p-1.5 rounded-lg w-max">
                                                                            {[0, 1, 2, 3, 4, 5, 6, 7].map((index) => {
                                                                                const currentPeriods = attendanceUpdates[student.id] || student.todayAttendance || new Array(8).fill(false);
                                                                                const isPresent = !!currentPeriods[index];

                                                                                return (
                                                                                    <button
                                                                                        key={index}
                                                                                        onClick={() => handlePeriodToggle(student.id, index, student.todayAttendance)}
                                                                                        title={`Period ${index + 1}`}
                                                                                        className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold transition-all ${isPresent
                                                                                            ? 'bg-emerald-500 text-white shadow-sm'
                                                                                            : 'bg-white dark:bg-gray-600 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-500'
                                                                                            }`}
                                                                                    >
                                                                                        {index + 1}
                                                                                    </button>
                                                                                );
                                                                            })}
                                                                        </div>
                                                                        {student.academic?.last_attendance_date === new Date().toISOString().split('T')[0] && (
                                                                            <span className="text-[10px] text-emerald-600 font-bold ml-1">Today's Log Found</span>
                                                                        )}
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex flex-col">
                                                                        <div className="flex items-center gap-2">
                                                                            <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                                                <div
                                                                                    className={`h-full rounded-full ${((student.attendance?.percentage || 0) < 75) ? 'bg-red-500' : 'bg-emerald-500'}`}
                                                                                    style={{ width: `${student.attendance?.percentage || 0}%` }}
                                                                                />
                                                                            </div>
                                                                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{student.attendance?.percentage || 0}%</span>
                                                                        </div>
                                                                        <div className="text-[10px] text-gray-500 mt-0.5">
                                                                            {student.attendance?.present || 0}h Pres / {student.attendance?.absent || 0}h Abs
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </td>
                                                        )}

                                                        {(!editMode || editMode === 'marks') && (
                                                            <td className="px-6 py-4">
                                                                {editMode === 'marks' ? (
                                                                    <input
                                                                        type="number"
                                                                        className="w-20 p-1 border rounded text-sm dark:bg-gray-700 dark:text-white"
                                                                        placeholder={student.marks}
                                                                        value={marksUpdates[student.id] ?? ''}
                                                                        onChange={(e) => handleMarksChange(student.id, e.target.value)}
                                                                    />
                                                                ) : (
                                                                    <span className={`font-medium ${student.marks < 40 ? 'text-red-600 dark:text-red-400' : 'text-gray-700 dark:text-gray-300'}`}>
                                                                        {student.marks}%
                                                                    </span>
                                                                )}
                                                            </td>
                                                        )}

                                                        {(!editMode || editMode === 'fees') && (
                                                            <td className="px-6 py-4">
                                                                {editMode === 'fees' ? (
                                                                    <input
                                                                        type="number"
                                                                        className="w-24 p-1 border rounded text-sm dark:bg-gray-700 dark:text-white"
                                                                        placeholder={student.fees?.pending || student.feesPending}
                                                                        value={feesUpdates[student.id] ?? ''}
                                                                        onChange={(e) => handleFeesChange(student.id, e.target.value)}
                                                                    />
                                                                ) : (
                                                                    student.fees && student.fees.pending > 0 ? (
                                                                        <span className="text-amber-600 dark:text-amber-400 font-medium">₹{parseInt(student.fees.pending).toLocaleString()}</span>
                                                                    ) : student.feesPending > 0 ? (
                                                                        <span className="text-amber-600 dark:text-amber-400 font-medium">₹{parseInt(student.feesPending).toLocaleString()}</span>
                                                                    ) : (
                                                                        <span className="text-emerald-600 dark:text-emerald-400 text-sm">{t('paid')}</span>
                                                                    )
                                                                )}
                                                            </td>
                                                        )}

                                                        {!editMode && (
                                                            <td className="px-6 py-4">
                                                                <div className="flex items-center gap-2">
                                                                    <RiskBadge level={student.riskProfile.level} t={t} />
                                                                    <button
                                                                        onClick={async () => {
                                                                            const result = await sendAlert(student.id);
                                                                            if (result.success) {
                                                                                alert(`Alert sent successfully for ${student.name}`);
                                                                            } else {
                                                                                alert(`Failed to send alert: ${result.error}`);
                                                                            }
                                                                        }}
                                                                        className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                                                                        title="Send Manual Alert"
                                                                    >
                                                                        <Bell className="w-4 h-4" />
                                                                    </button>
                                                                </div>
                                                            </td>
                                                        )}
                                                        <td className="px-6 py-4 text-right relative">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    const rect = e.currentTarget.getBoundingClientRect();
                                                                    setMenuPos({
                                                                        top: rect.bottom + 8,
                                                                        right: window.innerWidth - rect.right
                                                                    });
                                                                    setActiveMenu(student);
                                                                }}
                                                                className={`text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 p-1 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors ${activeMenu?.id === student.id ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600' : ''}`}
                                                            >
                                                                <MoreHorizontal className="w-5 h-5" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="9" className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                                                        No students found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    )}

                {/* View User Modal */}
                {viewingUser && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-4xl p-6 relative animate-in fade-in zoom-in duration-200">
                            <button
                                onClick={() => setViewingUser(null)}
                                className="absolute right-6 top-6 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 z-10"
                            >
                                <X size={24} />
                            </button>
                            <StudentProfile student={viewingUser} />
                        </div>
                    </div>
                )}

                {/* Edit User Modal */}
                {editingUser && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Edit {editingUser.role.charAt(0).toUpperCase() + editingUser.role.slice(1)}: {editingUser.name}</h2>
                                <button onClick={() => setEditingUser(null)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Name</label>
                                        <input required name="name" value={editingUser.name} onChange={handleEditChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                    {/* Email field removed */}
                                    {editingUser.role === 'student' && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                                                <select name="department" value={editingUser.department} onChange={handleEditChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                                    <option value="CSE">CSE</option>
                                                    <option value="ECE">ECE</option>
                                                    <option value="MECH">MECH</option>
                                                    <option value="CIVIL">CIVIL</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Class</label>
                                                <select name="studentClass" value={editingUser.studentClass} onChange={handleEditChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                                    <option value="Year 1">Year 1</option>
                                                    <option value="Year 2">Year 2</option>
                                                    <option value="Year 3">Year 3</option>
                                                    <option value="Year 4">Year 4</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Attendance (%)</label>
                                                <input required type="number" max="100" name="attendance" value={editingUser.attendance?.percentage ?? editingUser.attendance} onChange={(e) => setEditingUser({ ...editingUser, attendance: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marks (%)</label>
                                                <input required type="number" max="100" name="marks" value={editingUser.marks} onChange={handleEditChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pending Fees (₹)</label>
                                                <input type="number" name="feesPending" value={editingUser.fees?.pending ?? editingUser.feesPending} onChange={(e) => setEditingUser({ ...editingUser, feesPending: e.target.value })} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="pt-4 flex justify-end gap-3">
                                    <button type="button" onClick={() => setEditingUser(null)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">Cancel</button>
                                    <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold">Save Changes</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                {deletingUser && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in duration-200">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center flex-shrink-0">
                                    <AlertTriangle size={24} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Delete User?</h3>
                                    <p className="text-gray-500 dark:text-gray-400">Are you sure you want to delete <b>{deletingUser.name}</b>? This action cannot be undone.</p>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3">
                                <button onClick={() => setDeletingUser(null)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">Cancel</button>
                                <button onClick={() => handleDeleteUser(deletingUser.id)} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-bold">Delete Permanently</button>
                            </div>
                        </div>
                    </div>
                )}

                {isModalOpen && (
                    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 overflow-y-auto">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden my-8">
                            <div className="flex justify-between items-center p-6 border-b border-gray-100 dark:border-gray-700">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Add New User</h2>
                                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                                    <X size={24} />
                                </button>
                            </div>
                            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                                        <input required name="name" value={newStudent.name} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                    {/* Email field removed */}
                                    <div className="col-span-1">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                                        <input required type="password" name="password" value={newStudent.password} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                    <div className="col-span-1">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Roll / ID Number</label>
                                        <input required name="rollNo" value={newStudent.rollNo} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">User Role</label>
                                        <select name="role" value={newStudent.role} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                            <option value="student">Student</option>

                                            <option value="staff">Staff</option>
                                            <option value="admin">Administrator</option>
                                        </select>
                                    </div>
                                    {newStudent.role === 'student' && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                                                <select name="department" value={newStudent.department} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                                    <option value="CSE">CSE</option>
                                                    <option value="ECE">ECE</option>
                                                    <option value="MECH">MECH</option>
                                                    <option value="CIVIL">CIVIL</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year</label>
                                                <select name="studentClass" value={newStudent.studentClass} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                                    <option value="Year 1">Year 1</option>
                                                    <option value="Year 2">Year 2</option>
                                                    <option value="Year 3">Year 3</option>
                                                    <option value="Year 4">Year 4</option>

                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Semester</label>
                                                <select name="semester" value={newStudent.semester} onChange={handleInputChange} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                                    <option value="Sem 1">Sem 1</option>
                                                    <option value="Sem 2">Sem 2</option>
                                                    <option value="Sem 3">Sem 3</option>
                                                    <option value="Sem 4">Sem 4</option>
                                                    <option value="Sem 5">Sem 5</option>
                                                    <option value="Sem 6">Sem 6</option>
                                                    <option value="Sem 7">Sem 7</option>
                                                    <option value="Sem 8">Sem 8</option>
                                                </select>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <div className="pt-4 flex justify-end gap-3">
                                    <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">Cancel</button>
                                    <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold">Create User</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
                }


                {/* Floating Action Menu - Processed outside overflow container */}
                {
                    activeMenu && (
                        <>
                            <div
                                className="fixed inset-0 z-40"
                                onClick={() => setActiveMenu(null)}
                            />
                            <div
                                style={{
                                    top: `${menuPos.top}px`,
                                    right: `${menuPos.right}px`
                                }}
                                className="fixed w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 z-50 py-1 animate-in fade-in zoom-in duration-100"
                            >
                                <button
                                    onClick={() => {
                                        setViewingUser(activeMenu);
                                        setActiveMenu(null);
                                    }}
                                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400"
                                >
                                    <Eye className="w-4 h-4 mr-3" />
                                    View Details
                                </button>
                                <button
                                    onClick={() => {
                                        setEditingUser(activeMenu);
                                        setActiveMenu(null);
                                    }}
                                    className="w-full flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400"
                                >
                                    <Edit2 className="w-4 h-4 mr-3" />
                                    Edit User
                                </button>
                                <div className="h-px bg-gray-100 dark:bg-gray-700 my-1" />
                                <button
                                    onClick={() => {
                                        setDeletingUser(activeMenu);
                                        setActiveMenu(null);
                                    }}
                                    className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <Trash2 className="w-4 h-4 mr-3" />
                                    Delete User
                                </button>
                            </div>
                        </>
                    )
                }

            </div >
        </div >
    );
};

const StatsCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex items-start justify-between hover:shadow-md transition-all">
        <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
        </div>
        <div className={`p-3 rounded-lg ${color} text-white shadow-lg shadow-${color}/20 bg-opacity-90`}>
            <Icon className="w-6 h-6" />
        </div>
    </div>
);

const RiskBadge = ({ level, t }) => {
    const styles = {
        High: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800",
        Medium: "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-300 dark:border-orange-800",
        Low: "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-800",
        Safe: "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800"
    };

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${styles[level] || styles.Safe}`}>
            {t(level.toLowerCase())}
        </span>
    );
};

const TrendsDown = TrendingDown;

export default Dashboard;

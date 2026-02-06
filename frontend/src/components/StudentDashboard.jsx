import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import StudentProfile from './StudentProfile';
import { BookOpen, FileText, Bell, Home, Clock, CheckCircle, User } from 'lucide-react';
import ExamMarksView from './ExamMarksView'; // We'll create a simple view component or inline it

const StudentDashboard = () => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState('overview');
    const [data, setData] = useState({ subjects: [], assignments: [], notices: [] });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (activeTab !== 'overview') {
            fetchData(activeTab);
        }
    }, [activeTab]);

    const fetchData = async (type) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('srm_token');
            let url = `http://localhost:5000/api/${type}`;
            if (type === 'subjects') url = `http://localhost:5000/api/subjects/my`;

            const res = await fetch(url, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await res.json();
            if (result.success) {
                setData(prev => ({ ...prev, [type]: result.data }));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    const attendance = user.attendance || { present: 0, absent: 0, percentage: 0 };
    const fees = user.fees || { paid: 0, pending: 0, total: 0 };

    const tabs = [
        { id: 'overview', label: 'Overview', icon: Home },
        { id: 'subjects', label: 'Subjects', icon: BookOpen },
        { id: 'exam_marks', label: 'EXAM MARKS', icon: FileText },
        { id: 'assignments', label: 'Assignments', icon: FileText },
        { id: 'notices', label: 'Notices', icon: Bell },
        { id: 'profile', label: 'Profile', icon: User },
    ];

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
            {/* Sidebar */}
            <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4">
                <div className="mb-8 px-2">
                    <h1 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">Student Portal</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Welcome, {user.name}</p>
                </div>
                <nav className="space-y-1">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === tab.id
                                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`}
                        >
                            <tab.icon size={18} className="mr-3" />
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-8">
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Attendance Card */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                                <Clock className="mr-2 text-indigo-500" /> Attendance
                            </h2>
                            <div className="flex justify-between items-center mb-4">
                                <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{attendance.percentage}%</div>
                                <div className="text-sm text-gray-500">
                                    <span className="text-green-500 font-bold">{attendance.present}h Present</span> / <span className="text-red-500 font-bold">{attendance.absent}h Absent</span>
                                </div>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${attendance.percentage}%` }}></div>
                            </div>
                        </div>

                        {/* Fees Card */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                                <CheckCircle className="mr-2 text-emerald-500" /> Fee Status
                            </h2>
                            <div className="flex justify-between items-end">
                                <div>
                                    <p className="text-sm text-gray-500">Pending</p>
                                    <p className="text-2xl font-bold text-orange-500">₹{fees.pending.toLocaleString()}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-gray-500">Paid</p>
                                    <p className="text-xl font-semibold text-emerald-600">₹{fees.paid.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'subjects' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {data.subjects.map(sub => (
                            <div key={sub.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-gray-900 dark:text-white">{sub.name}</h3>
                                    <span className="text-xs bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded">{sub.code}</span>
                                </div>
                                <p className="text-sm text-gray-500 mb-4">{sub.department} • {sub.credits} Credits</p>

                                {sub.subjectMarks && sub.subjectMarks.length > 0 ? (
                                    <div className="mb-4 p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg border border-indigo-100 dark:border-indigo-800">
                                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wide">Subject Mark</p>
                                        <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-300">{sub.subjectMarks[0].score}/100</p>
                                    </div>
                                ) : (
                                    <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                                        <p className="text-xs text-gray-400 font-medium">No marks uploaded yet</p>
                                    </div>
                                )}

                                <div className="text-xs text-gray-400">Faculty: {sub.Faculty ? sub.Faculty.map(f => f.name).join(', ') : 'TBA'}</div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'exam_marks' && (
                    <ExamMarksView />
                )}

                {activeTab === 'assignments' && (
                    <div className="space-y-4">
                        {data.assignments.map(ass => (
                            <div key={ass.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-white">{ass.title}</h3>
                                    <p className="text-sm text-gray-500 mb-1">{ass.Subject?.name} • Due: {new Date(ass.dueDate).toLocaleDateString()}</p>
                                    <p className="text-sm text-gray-600 dark:text-gray-300">{ass.description}</p>
                                </div>
                                <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700">View</button>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'notices' && (
                    <div className="space-y-4">
                        {data.notices.map(notice => (
                            <div key={notice.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border-l-4 border-yellow-400">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-gray-900 dark:text-white">{notice.title}</h3>
                                    <span className="text-xs text-gray-400">{new Date(notice.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p className="text-gray-600 dark:text-gray-300">{notice.content}</p>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'profile' && (
                    <StudentProfile student={user} />
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;

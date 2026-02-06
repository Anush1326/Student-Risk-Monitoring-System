import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { BookOpen, Users, ClipboardList, Plus, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const StatsCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between">
            <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</p>
                <p className="text-2xl font-bold mt-2 text-gray-900 dark:text-white">{value}</p>
            </div>
            <div className={`p-3 rounded-lg ${color} bg-opacity-10 text-opacity-100`}>
                <Icon size={24} className={color.replace('bg-', 'text-')} />
            </div>
        </div>
    </div>
);

const SubjectCard = ({ subject, onMarksClick }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">{subject.name}</h3>
                <p className="text-sm text-gray-500 font-medium">{subject.code}</p>
            </div>
            <span className="px-2 py-1 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-md">
                Section {subject.FacultySubject?.section || 'A'}
            </span>
        </div>
        <div className="flex space-x-2 mt-4">
            <button className="flex-1 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors">
                Attendance
            </button>
            <button onClick={() => onMarksClick(subject)} className="flex-1 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors">
                Marks
            </button>
        </div>
    </div>
);

const FacultyDashboard = () => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [activeTab, setActiveTab] = useState('dashboard');
    const [subjects, setSubjects] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSubject, setSelectedSubject] = useState(null);
    const [marksStudents, setMarksStudents] = useState([]);
    const [isMarksModalOpen, setIsMarksModalOpen] = useState(false);

    useEffect(() => {
        fetchSubjects();
        fetchStudents();
    }, []);

    const fetchSubjects = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch('http://localhost:5000/api/subjects/my', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setSubjects(data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch('http://localhost:5000/api/users/my-students', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) {
                setStudents(data);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const handleManageMarks = async (subject) => {
        setSelectedSubject(subject);
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch(`http://localhost:5000/api/marks/students/${subject.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setMarksStudents(data.data);
                setIsMarksModalOpen(true);
            }
        } catch (err) {
            console.error(err);
            alert('Failed to fetch students for marks');
        }
    };

    const handleMarkChange = (studentId, value) => {
        setMarksStudents(prev => prev.map(s =>
            s.id === studentId ? { ...s, mark: value } : s
        ));
    };

    const saveMarks = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            const marksPayload = marksStudents
                .filter(s => s.mark !== undefined && s.mark !== '')
                .map(s => ({
                    studentId: s.id,
                    score: parseFloat(s.mark)
                }));

            if (marksPayload.length === 0) {
                setIsMarksModalOpen(false);
                return;
            }

            const res = await fetch('http://localhost:5000/api/marks/update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    subjectId: selectedSubject.id,
                    marks: marksPayload
                })
            });

            const data = await res.json();
            if (data.success) {
                alert('Marks updated successfully');
                setIsMarksModalOpen(false);
            } else {
                alert('Failed to update marks');
            }
        } catch (err) {
            console.error(err);
            alert('Error updating marks');
        }
    };

    const renderContent = () => {
        switch (activeTab) {
            case 'assignments':
                return <div className="p-8"><h2 className="text-2xl font-bold mb-4">Assignments Manager</h2><p>Coming Soon...</p></div>;
            case 'attendance':
                return <div className="p-8"><h2 className="text-2xl font-bold mb-4">Attendance Manager</h2><p>Coming Soon...</p></div>;
            case 'students':
                return (
                    <div className="p-8">
                        <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">My Students</h2>
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs uppercase text-gray-500 dark:text-gray-400 font-semibold">
                                            <th className="px-6 py-3">Name</th>
                                            <th className="px-6 py-3">Roll No</th>
                                            <th className="px-6 py-3">Class</th>
                                            <th className="px-6 py-3">Pending Fees</th>
                                            <th className="px-6 py-3">Risk</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                        {students.length > 0 ? (
                                            students.map(student => (
                                                <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{student.name}</td>
                                                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{student.rollNo}</td>
                                                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{student.studentClass}</td>
                                                    <td className="px-6 py-4 font-medium text-orange-600 dark:text-orange-400">
                                                        {student.fees?.pending > 0 ? `₹${student.fees.pending.toLocaleString()}` : <span className="text-emerald-600 dark:text-emerald-400">Paid</span>}
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${student.riskProfile?.level === 'High' ? 'bg-red-100 text-red-700' :
                                                            student.riskProfile?.level === 'Medium' ? 'bg-orange-100 text-orange-700' :
                                                                'bg-emerald-100 text-emerald-700'
                                                            }`}>
                                                            {student.riskProfile?.level || 'Safe'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No students found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                );
            default:
                return (
                    <div className="p-8 space-y-8">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Welcome back, {user?.name}
                            </h1>
                            <p className="text-gray-500 dark:text-gray-400 mt-1">
                                Here's what's happening with your classes today.
                            </p>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <StatsCard
                                icon={BookOpen}
                                label="Assigned Subjects"
                                value={subjects.length}
                                color="bg-indigo-600"
                            />
                            <StatsCard
                                icon={Users}
                                label="Total Students"
                                value={subjects.length * 60} // Mock estimate
                                color="bg-emerald-600"
                            />
                            <StatsCard
                                icon={ClipboardList}
                                label="Pending Grading"
                                value="12"
                                color="bg-orange-600"
                            />
                        </div>

                        {/* Subjects Grid */}
                        <div>
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Classes</h2>
                            </div>
                            {loading ? (
                                <p>Loading subjects...</p>
                            ) : subjects.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {subjects.map(subject => (
                                        <SubjectCard key={subject.id} subject={subject} onMarksClick={handleManageMarks} />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-dashed border-gray-300">
                                    <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                                    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No subjects assigned</h3>
                                    <p className="mt-1 text-sm text-gray-500">Contact admin to get classes assigned.</p>
                                </div>
                            )}
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="flex min-h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-900">
            <Sidebar
                activeTab={activeTab}
                onTabChange={setActiveTab}
                t={t}
                role={user?.role || 'staff'}
            />
            <div className="flex-1 overflow-y-auto">
                {renderContent()}
            </div>

            {/* Marks Manager Modal */}
            {isMarksModalOpen && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-2xl p-6 overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Manage Marks</h2>
                                <p className="text-sm text-gray-500">{selectedSubject?.name} ({selectedSubject?.code})</p>
                            </div>
                            <button onClick={() => setIsMarksModalOpen(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                                <X size={24} />
                            </button>
                        </div>

                        <div className="max-h-[60vh] overflow-y-auto mb-6">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 dark:bg-gray-900/50 sticky top-0">
                                    <tr>
                                        <th className="px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Roll No</th>
                                        <th className="px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Name</th>
                                        <th className="px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Mark (100)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {marksStudents.map(student => (
                                        <tr key={student.id}>
                                            <td className="px-4 py-3 text-gray-900 dark:text-white">{student.rollNo}</td>
                                            <td className="px-4 py-3 text-gray-900 dark:text-white">{student.name}</td>
                                            <td className="px-4 py-3">
                                                <input
                                                    type="number"
                                                    max="100"
                                                    className="w-24 p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                    value={student.mark}
                                                    onChange={(e) => handleMarkChange(student.id, e.target.value)}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                    {marksStudents.length === 0 && (
                                        <tr>
                                            <td colSpan="3" className="px-4 py-8 text-center text-gray-500">No students enrolled yet.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button onClick={() => setIsMarksModalOpen(false)} className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">Cancel</button>
                            <button onClick={saveMarks} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-bold">Save Marks</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FacultyDashboard;

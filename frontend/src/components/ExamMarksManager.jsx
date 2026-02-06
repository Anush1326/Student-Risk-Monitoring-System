import React, { useState, useEffect } from 'react';
import { Save, Search, AlertCircle } from 'lucide-react';

const ExamMarksManager = () => {
    const [department, setDepartment] = useState('');
    const [year, setYear] = useState('');
    const [subjectId, setSubjectId] = useState('');
    const [examType, setExamType] = useState('Internal 1');
    const [totalMax, setTotalMax] = useState(100);

    const [subjects, setSubjects] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Fetch subjects when Dept/Year changes
    useEffect(() => {
        if (department && year) {
            fetchSubjects();
        } else {
            setSubjects([]);
        }
    }, [department, year]);

    // Fetch specific subject marks interaction
    useEffect(() => {
        if (subjectId) {
            fetchMarks();
        } else {
            setStudents([]);
        }
    }, [subjectId]);

    const fetchSubjects = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            // Assuming we have an endpoint to filter subjects or we fetch all and filter client side
            // Ideally: GET /api/subjects?department=CSE&year=Year 1
            const res = await fetch(`http://localhost:5000/api/subjects`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                const filtered = data.data.filter(s => s.department === department && s.year === year);
                setSubjects(filtered);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMarks = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('srm_token');
            const res = await fetch(`http://localhost:5000/api/marks/subject/${subjectId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                // Transform data for UI
                // Data: [{ studentId, name, rollNumber, marks: [] }]
                // We need to extract the score for the selected examType
                const uiData = data.data.map(item => {
                    const markEntry = item.marks.find(m => m.examType === examType);
                    return {
                        ...item,
                        currentScore: markEntry ? markEntry.score : '',
                        currentMax: markEntry ? markEntry.totalMax : 100
                    };
                });
                setStudents(uiData);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleScoreChange = (studentId, val) => {
        setStudents(prev => prev.map(s =>
            s.studentId === studentId ? { ...s, currentScore: val } : s
        ));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const token = localStorage.getItem('srm_token');

            const updates = students
                .filter(s => s.currentScore !== '' && s.currentScore !== null) // Only send filled marks
                .map(s => ({
                    studentId: s.studentId,
                    score: parseFloat(s.currentScore)
                }));

            const payload = {
                subjectId,
                examType,
                totalMax,
                updates
            };

            const res = await fetch('http://localhost:5000/api/marks/update', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const data = await res.json();
            if (data.success) {
                alert('Marks updated successfully');
                fetchMarks(); // Refresh
            } else {
                alert('Failed: ' + data.message);
            }
        } catch (err) {
            alert('Error saving marks');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Controls */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 grid grid-cols-1 md:grid-cols-5 gap-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Department</label>
                    <select value={department} onChange={e => setDepartment(e.target.value)} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        <option value="">Select Dept</option>
                        <option>CSE</option><option>ECE</option><option>MECH</option><option>CIVIL</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Year</label>
                    <select value={year} onChange={e => setYear(e.target.value)} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        <option value="">Select Year</option>
                        <option>Year 1</option><option>Year 2</option><option>Year 3</option><option>Year 4</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                    <select value={subjectId} onChange={e => setSubjectId(e.target.value)} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" disabled={!subjects.length}>
                        <option value="">Select Subject</option>
                        {subjects.map(s => (
                            <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Exam Type</label>
                    <select value={examType} onChange={e => { setExamType(e.target.value); if (subjectId) fetchMarks(); }} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                        <option>Internal 1</option>
                        <option>Internal 2</option>
                        <option>Assignment 1</option>
                        <option>Assignment 2</option>
                        <option>Midterm</option>
                        <option>Final</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Max Marks</label>
                    <input type="number" value={totalMax} onChange={e => setTotalMax(e.target.value)} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                </div>
            </div>

            {/* Students List */}
            {subjectId && (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                        <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            Students List
                        </h3>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
                        >
                            <Save size={18} />
                            {saving ? 'Saving...' : 'Save Marks'}
                        </button>
                    </div>

                    {loading ? (
                        <div className="p-8 text-center text-gray-500">Loading student list...</div>
                    ) : students.length === 0 ? (
                        <div className="p-8 text-center text-gray-500 flex flex-col items-center">
                            <AlertCircle size={48} className="mb-2 opacity-50" />
                            <p>No students found enrolled in this subject.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 dark:bg-gray-900/50 text-xs uppercase text-gray-500 font-semibold">
                                    <tr>
                                        <th className="px-6 py-4">Roll No</th>
                                        <th className="px-6 py-4">Name</th>
                                        <th className="px-6 py-4 w-48">Marks (Out of {totalMax})</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {students.map(student => (
                                        <tr key={student.studentId} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">{student.rollNumber}</td>
                                            <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{student.name}</td>
                                            <td className="px-6 py-4">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max={totalMax}
                                                    value={student.currentScore}
                                                    onChange={(e) => handleScoreChange(student.studentId, e.target.value)}
                                                    className="w-full p-2 border rounded focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                                    placeholder="Enter Marks"
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ExamMarksManager;

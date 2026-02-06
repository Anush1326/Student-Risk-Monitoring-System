import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const ExamMarksView = () => {
    const { user } = useAuth();
    const [marksData, setMarksData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) fetchMarks();
    }, [user]);

    const fetchMarks = async () => {
        try {
            const token = localStorage.getItem('srm_token');
            // GET /api/marks/student/:id
            const res = await fetch(`http://localhost:5000/api/marks/student/${user.id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                setMarksData(data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading marks...</div>;

    if (marksData.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8 text-center">
                <p className="text-gray-500 dark:text-gray-400">No exam marks record found.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Exam Marks</h2>
            <div className="grid grid-cols-1 gap-6">
                {marksData.map((subjectData, idx) => (
                    <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="bg-indigo-50 dark:bg-indigo-900/20 px-6 py-4 border-b border-indigo-100 dark:border-indigo-800">
                            <h3 className="font-bold text-lg text-indigo-900 dark:text-indigo-100">
                                {subjectData.subject.name} <span className="text-sm font-normal text-indigo-600 dark:text-indigo-300">({subjectData.subject.code})</span>
                            </h3>
                        </div>
                        <div className="p-0">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 dark:bg-gray-900/50 text-xs uppercase text-gray-500 font-medium">
                                    <tr>
                                        <th className="px-6 py-3">Exam Type</th>
                                        <th className="px-6 py-3 text-right">Score</th>
                                        <th className="px-6 py-3 text-right">Max</th>
                                        <th className="px-6 py-3 text-right">%</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {subjectData.marks.map((mark, mIdx) => {
                                        const percentage = Math.round((mark.score / mark.total) * 100);
                                        return (
                                            <tr key={mIdx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                                <td className="px-6 py-3 font-medium text-gray-700 dark:text-gray-300">{mark.examType}</td>
                                                <td className="px-6 py-3 text-right font-bold text-gray-900 dark:text-white">{mark.score}</td>
                                                <td className="px-6 py-3 text-right text-gray-500">{mark.total}</td>
                                                <td className="px-6 py-3 text-right">
                                                    <span className={`px-2 py-1 rounded text-xs font-bold ${percentage >= 75 ? 'bg-green-100 text-green-700' :
                                                            percentage >= 50 ? 'bg-yellow-100 text-yellow-700' :
                                                                'bg-red-100 text-red-700'
                                                        }`}>
                                                        {percentage}%
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ExamMarksView;

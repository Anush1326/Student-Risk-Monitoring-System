import React from 'react';
import { calculateRisk } from '../data/students';
import { CheckCircle, AlertTriangle, XCircle, BookOpen, Clock, AlertOctagon } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const StudentProfile = ({ student }) => {
    const { t } = useLanguage();
    if (!student) return <div className="dark:text-white">Student not found.</div>;

    // Adapt backend data structure to component expectation
    const attendanceValue = student.attendance?.percentage || 0;
    const marksValue = student.marks || 75; // specific marks not in backend yet, default to safe value
    const feesPendingValue = student.fees?.pending || 0;

    // Safe access to risk profile
    const riskCalcStudent = {
        ...student,
        attendance: attendanceValue,
        marks: marksValue,
        feesPending: feesPendingValue
    };

    // Calculate local risk metrics to get factors and score (which backend doesn't send yet)
    const localRiskData = calculateRisk(riskCalcStudent) || { score: 0, level: 'Low', factors: [] };

    // Merge with backend risk level if available
    const riskData = {
        ...localRiskData,
        level: student.riskProfile?.level || localRiskData.level,
        score: student.riskProfile?.score || localRiskData.score
    };

    const { score, level, factors } = riskData;

    const getRiskColor = (level) => {
        const safeLevel = level || 'Low';
        switch (safeLevel) {
            case 'High': return 'text-red-600 bg-red-50 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800';
            case 'Medium': return 'text-orange-600 bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:text-orange-400 dark:border-orange-800';
            case 'Low': return 'text-yellow-600 bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800';
            default: return 'text-emerald-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800';
        }
    };

    const getGaugeColor = (level) => {
        switch (level) {
            case 'High': return '#ef4444';
            case 'Medium': return '#f97316';
            case 'Low': return '#eab308';
            default: return '#10b981';
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header Profile Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-6 transition-colors">
                <div className="w-24 h-24 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-3xl font-bold border-4 border-white dark:border-gray-700 shadow-lg">
                    {student.name.charAt(0)}
                </div>
                <div className="flex-1 text-center md:text-left">
                    <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{student.name}</h2>
                        <span className={`px-3 py-1 rounded-full text-sm font-bold border ${getRiskColor(level)}`}>
                            {t((level || 'low').toLowerCase())} {t('risk')}
                        </span>
                    </div>
                    <p className="text-gray-500 dark:text-gray-400 mb-4">{student.rollNo} • {student.department} Department</p>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg border border-transparent dark:border-gray-600">
                            <Clock className="w-5 h-5 text-indigo-500" />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{t('attendance')}</p>
                                <p className="font-semibold text-gray-900 dark:text-white">{attendanceValue}%</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg border border-transparent dark:border-gray-600">
                            <BookOpen className="w-5 h-5 text-indigo-500" />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">{t('marks')} (Avg)</p>
                                <p className="font-semibold text-gray-900 dark:text-white">{marksValue}%</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 p-3 rounded-lg border border-transparent dark:border-gray-600">
                            <AlertOctagon className="w-5 h-5 text-indigo-500" />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Pending Fees</p>
                                <p className="font-semibold text-gray-900 dark:text-white">{feesPendingValue > 0 ? `₹${feesPendingValue}` : t('paid')}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Risk Factors */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                        <AlertTriangle className="w-5 h-5 mr-2 text-amber-500" />
                        {t('riskFactors')}
                    </h3>
                    {factors.length > 0 ? (
                        <ul className="space-y-3">
                            {factors.map((factor, index) => (
                                <li key={index} className="flex items-start bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-800/50">
                                    <XCircle className="w-5 h-5 text-red-500 mr-3 mt-0.5" />
                                    <div>
                                        <p className="font-semibold text-red-700 dark:text-red-300">{factor.type}</p>
                                        <p className="text-sm text-red-600 dark:text-red-400">{factor.message}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-40 text-center text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            <CheckCircle className="w-10 h-10 text-emerald-500 mb-2" />
                            <p>{t('noMajorRisks')}</p>
                            <p className="text-xs">{t('keepItUp')}</p>
                        </div>
                    )}
                </div>

                {/* Gauge Chart */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 text-center">{t('riskScore')}</h3>
                    <div className="flex flex-col items-center justify-center p-6">
                        <div className="relative w-40 h-40">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle
                                    cx="80" cy="80" r="70"
                                    stroke="currentColor"
                                    className="text-gray-100 dark:text-gray-700"
                                    strokeWidth="12" fill="none"
                                />
                                <circle
                                    cx="80" cy="80" r="70"
                                    stroke={getGaugeColor(level)}
                                    strokeWidth="12"
                                    fill="none"
                                    strokeDasharray={440}
                                    strokeDashoffset={440 - (440 * score) / 100}
                                    strokeLinecap="round"
                                    className="transition-all duration-1000 ease-out"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-3xl font-bold text-gray-900 dark:text-white">{score}</span>
                                <span className={`text-xs uppercase font-bold text-${getGaugeColor(level).replace('#', 'text-')}`}>
                                    {t(level.toLowerCase())}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default StudentProfile;

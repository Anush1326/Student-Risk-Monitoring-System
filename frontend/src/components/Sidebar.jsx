import React from 'react';
import { Home, Users, TrendingDown, AlertTriangle, FileText } from 'lucide-react';

const Sidebar = ({ activeTab, onTabChange, t, role }) => {
    const allNavItems = [

        { id: null, label: t('dashboard') || 'Dashboard', icon: Home, color: 'text-indigo-600 dark:text-indigo-400', roles: ['admin', 'staff', 'faculty', 'student'] },
        { id: 'subjects', label: 'Subjects', icon: Users, color: 'text-purple-600 dark:text-purple-400', roles: ['admin', 'staff', 'faculty', 'student'] },
        { id: 'assignments', label: 'Assignments', icon: TrendingDown, color: 'text-orange-600 dark:text-orange-400', roles: ['staff', 'faculty', 'student'] },
        { id: 'notices', label: 'Notices', icon: AlertTriangle, color: 'text-red-600 dark:text-red-400', roles: ['admin', 'staff', 'faculty'] },
        { id: 'attendance', label: t('attendance') || 'Attendance', icon: Users, color: 'text-emerald-600 dark:text-emerald-400', roles: ['admin', 'staff', 'faculty'] },
        { id: 'marks', label: t('marks') || 'Marks', icon: TrendingDown, color: 'text-blue-600 dark:text-blue-400', roles: ['admin', 'staff', 'faculty'] },
        { id: 'fees', label: t('fees') || 'Fees', icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400', roles: ['admin'] },
        { id: 'exam_marks', label: 'EXAM MARKS', icon: FileText, color: 'text-pink-600 dark:text-pink-400', roles: ['admin', 'staff', 'faculty', 'student'] },
        { id: 'students', label: 'My Students', icon: Users, color: 'text-emerald-600 dark:text-emerald-400', roles: ['faculty'] },
        { id: 'users', label: 'Users', icon: Users, color: 'text-gray-600 dark:text-gray-400', roles: ['admin'] } // Explicit User Mgmt
    ];


    const navItems = allNavItems.filter(item => item.roles.includes(role));

    return (
        <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 min-h-[calc(100vh-4rem)] p-4 space-y-2 hidden md:block transition-colors">
            {navItems.map((item) => {
                const isActive = activeTab === item.id;
                const Icon = item.icon;

                return (
                    <button
                        key={item.id ?? 'overview'}
                        onClick={() => onTabChange(item.id)}
                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                            ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 shadow-sm border border-indigo-100 dark:border-indigo-900/50'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:text-gray-900 dark:hover:text-gray-200'
                            }`}
                    >
                        <div className={`${isActive ? item.color : 'text-gray-400 dark:text-gray-500'} transition-colors`}>
                            <Icon size={20} />
                        </div>
                        <span className="font-medium text-sm">{item.label}</span>
                        {isActive && (
                            <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                        )}
                    </button>
                );
            })}
        </div>
    );
};

export default Sidebar;

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { User, Mail, Hash, Briefcase, Calendar, Shield } from 'lucide-react';

const UserProfile = () => {
    const { user } = useAuth();
    const { t } = useLanguage();

    if (!user) return null;

    return (
        <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                {t('myProfile') || 'My Profile'}
            </h1>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="bg-indigo-600 h-32 w-full"></div>
                <div className="px-8 pb-8">
                    <div className="relative flex justify-between items-end -mt-12 mb-6">
                        <div className="h-24 w-24 rounded-full bg-white dark:bg-gray-800 p-1">
                            <div className="h-full w-full rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 text-3xl font-bold border-4 border-white dark:border-gray-800">
                                {user.name?.charAt(0)}
                            </div>
                        </div>
                        <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300 capitalize">
                            {user.role}
                        </span>
                    </div>

                    <div className="space-y-1">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{user.name}</h2>
                        <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
                    </div>

                    <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                                {t('personalDetails') || 'Personal Details'}
                            </h3>

                            <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                                <User className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">{t('name') || 'Full Name'}</p>
                                    <p className="font-medium">{user.name}</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                                <Mail className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">{t('email') || 'Email Address'}</p>
                                    <p className="font-medium">{user.email}</p>
                                </div>
                            </div>

                            {user.phoneNumber && (
                                <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                                    <Hash className="w-5 h-5 text-gray-400" />
                                    <div>
                                        <p className="text-xs text-gray-500">{t('phone') || 'Phone Number'}</p>
                                        <p className="font-medium">{user.phoneNumber}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
                                {t('academicInfo') || 'Academic Information'}
                            </h3>

                            <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                                <Hash className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">{t('rollNo') || 'Roll Number'}</p>
                                    <p className="font-medium">{user.rollNumber || user.rollNo || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                                <Briefcase className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">{t('department') || 'Department'}</p>
                                    <p className="font-medium">{user.department || 'General'}</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                                <Calendar className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">{t('class') || 'Class/Year'}</p>
                                    <p className="font-medium">{user.studentClass || 'N/A'}</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3 text-gray-700 dark:text-gray-300">
                                <Shield className="w-5 h-5 text-gray-400" />
                                <div>
                                    <p className="text-xs text-gray-500">{t('role') || 'Access Role'}</p>
                                    <p className="font-medium capitalize">{user.role}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserProfile;

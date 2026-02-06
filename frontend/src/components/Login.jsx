import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { GraduationCap, Briefcase, ChevronRight, Loader2, Lock, User, Eye, EyeOff } from 'lucide-react';
import { ThemeToggle, LanguageSelector } from './SettingsControls';

const Login = () => {
    const { login } = useAuth();
    const { t } = useLanguage();
    const [role, setRole] = useState('student'); // 'student' or 'staff' - purely for UI now
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [credentials, setCredentials] = useState({ rollNumber: '', password: '' });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setCredentials({ ...credentials, [e.target.name]: e.target.value });
        setError('');
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Call backend login
        const result = await login(credentials.rollNumber, credentials.password, role);

        if (!result.success) {
            setError(result.error || t('invalidCredentials'));
            setLoading(false);
        }
        // If success, AuthContext will update 'user' state, which typically triggers a redirect or re-render in App.js
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-indigo-100 dark:from-gray-900 dark:via-indigo-950 dark:to-gray-900 flex items-center justify-center p-4 transition-colors relative">

            {/* Settings Toggles for Login Page */}
            <div className="absolute top-4 right-4 flex gap-2 z-10">
                <LanguageSelector />
                <ThemeToggle />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden transform transition-all hover:shadow-2xl duration-300">
                <div className="p-8">
                    <div className="text-center mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{t('welcome')}</h1>
                        <p className="text-gray-500 dark:text-gray-400">{t('systemName')}</p>
                    </div>

                    {/* Role Toggle - Optional now, but kept for UI consistency */}
                    <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg mb-6 transition-colors">
                        <button
                            onClick={() => { setRole('student'); setError(''); setCredentials({ rollNumber: '', password: '' }); }}
                            className={`flex-1 flex items-center justify-center py-2.5 text-sm font-medium rounded-md transition-all duration-200 ${role === 'student'
                                ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-300 shadow-sm'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                }`}
                        >
                            <GraduationCap className="w-4 h-4 mr-2" />
                            {t('roleStudent')}
                        </button>
                        <button
                            onClick={() => { setRole('staff'); setError(''); setCredentials({ rollNumber: '', password: '' }); }}
                            className={`flex-1 flex items-center justify-center py-2.5 text-sm font-medium rounded-md transition-all duration-200 ${role === 'staff'
                                ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-300 shadow-sm'
                                : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                }`}
                        >
                            <Briefcase className="w-4 h-4 mr-2" />
                            {t('roleStaff')}
                        </button>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="mb-4"></div>

                        <div className="space-y-2">
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    name="rollNumber"
                                    placeholder={role === 'student' ? "Student Roll Number" : "Staff ID / Admin ID"}
                                    required
                                    value={credentials.rollNumber}
                                    onChange={handleChange}
                                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                                />
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder={t('password')}
                                    required
                                    value={credentials.password}
                                    onChange={handleChange}
                                    className="w-full pl-10 pr-10 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all dark:text-white"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 focus:outline-none"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                            <div className="flex justify-end">
                                <button type="button" className="text-sm text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors">
                                    {t('forgotPassword')}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="text-red-500 text-sm text-center font-medium animate-pulse">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed group mt-2"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    {t('login')}
                                    <ChevronRight className="w-5 h-5 ml-1 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 px-8 py-4 border-t border-gray-100 dark:border-gray-700 text-center transition-colors">
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                        &copy; 2026 SRM Institute. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;

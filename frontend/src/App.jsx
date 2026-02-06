import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { StudentProvider } from './context/StudentContext';
import { ThemeToggle, LanguageSelector } from './components/SettingsControls';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import StudentDashboard from './components/StudentDashboard';
import FacultyDashboard from './components/FacultyDashboard';

import UserProfile from './components/UserProfile';

const Header = ({ setView, currentView }) => {
  const { logout, user } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm sticky top-0 z-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center cursor-pointer" onClick={() => setView('dashboard')}>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              {t('systemName')}
            </span>
            <span className="ml-2 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full">v1.1</span>
          </div>
          <div className="flex items-center space-x-4">
            <LanguageSelector />
            <ThemeToggle />

            <button
              onClick={() => setView(currentView === 'profile' ? 'dashboard' : 'profile')}
              className="flex items-center space-x-3 focus:outline-none hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors"
              title="Toggle Profile/Dashboard"
            >
              <div className="text-right hidden sm:block border-l border-gray-200 dark:border-gray-600 pl-4 ml-2">
                <div className="text-sm font-medium text-gray-900 dark:text-white">{user?.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user?.role}</div>
              </div>
              <div className="h-8 w-8 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                {user?.name?.charAt(0)}
              </div>
            </button>

            <button
              onClick={logout}
              className="text-sm text-gray-500 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-500 transition-colors"
            >
              {t('logout')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const MainContent = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [view, setView] = React.useState('dashboard');

  if (!user) {
    return <Login />;
  }

  const renderContent = () => {
    if (view === 'profile') return <UserProfile />;

    // Role-Based Routing
    if (user.role === 'admin' || user.role === 'staff') return <Dashboard />;
    if (user.role === 'faculty') return <FacultyDashboard />;
    if (user.role === 'student') return <StudentDashboard />;

    // Fallback
    return <Dashboard />;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 font-sans transition-colors duration-200">
      <Header setView={setView} currentView={view} />
      <div className="py-6">
        {renderContent()}
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <StudentProvider>
            <MainContent />
          </StudentProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;

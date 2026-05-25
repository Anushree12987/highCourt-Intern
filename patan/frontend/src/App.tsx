import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Cases } from './pages/Cases';
import { Staff } from './pages/Staff';
import { Reports } from './pages/Reports';
import { Notifications } from './pages/Notifications';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';
import { ErrorPage } from './pages/ErrorPage';

const MainLayout: React.FC = () => {
  const { user, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  // Sync hash changes for URL bookmark-style navigation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '');
      if (hash) {
        setCurrentTab(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Run on initial render
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (tab: string) => {
    window.location.hash = `#/${tab}`;
    setCurrentTab(tab);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-court-950 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs text-slate-400 mt-4 font-mono tracking-widest uppercase">
          Initializing Digital Case Registry Portal...
        </span>
      </div>
    );
  }

  if (!user) {
    return <Login onLoginSuccess={() => navigateTo('dashboard')} />;
  }

  // Component Router Mapping with security clearance checks
  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'cases':
        return <Cases />;
      case 'staff':
        if (['Admin', 'IT Officer', 'Registrar', 'Staff'].includes(user.role)) {
          return <Staff />;
        }
        return <ErrorPage type="403" onBackToDashboard={() => navigateTo('dashboard')} />;
      case 'reports':
        return <Reports />;
      case 'notifications':
        return <Notifications />;
      case 'profile':
        return <Profile />;
      case 'settings':
        if (['Admin', 'IT Officer', 'Registrar'].includes(user.role)) {
          return <Settings />;
        }
        return <ErrorPage type="403" onBackToDashboard={() => navigateTo('dashboard')} />;
      default:
        return <ErrorPage type="404" onBackToDashboard={() => navigateTo('dashboard')} />;
    }
  };

  return (
    <div className="min-h-screen bg-court-950 flex flex-col">
      {/* Top Banner Header */}
      <Navbar />

      {/* Main Body Shell */}
      <div className="flex flex-1 relative">
        <Sidebar currentPath={currentTab} onNavigate={navigateTo} />
        
        {/* Dynamic page viewport */}
        <main className="flex-1 p-6 md:p-8 max-h-[calc(100vh-65px)] overflow-y-auto bg-gradient-to-br from-court-950 to-court-900">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <MainLayout />
    </AuthProvider>
  );
}

export default App;

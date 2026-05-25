import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Bell, LogOut, User, Clock, Wifi, WifiOff } from 'lucide-react';
import { getLocalData, api } from '../../services/api';

export const Navbar: React.FC = () => {
  const { user, logout, isOffline } = useAuth();
  const [time, setTime] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    // Tick Clock
    const timer = setInterval(() => {
      const date = new Date();
      setTime(date.toLocaleTimeString('en-US', { hour12: true }));
    }, 1000);

    // Fetch Alerts for current user role
    const fetchAlerts = async () => {
      try {
        if (!isOffline) {
          const res = await api.get('/notifications');
          setAlerts(res.data.slice(0, 3));
        } else {
          const mockAlerts = getLocalData('mock_notifications');
          const filtered = mockAlerts.filter(
            n => n.targetRole === 'All' || n.targetRole === user?.role
          );
          setAlerts(filtered.slice(0, 3));
        }
      } catch (e) {
        // Fallback
        const mockAlerts = getLocalData('mock_notifications');
        const filtered = mockAlerts.filter(
          n => n.targetRole === 'All' || n.targetRole === user?.role
        );
        setAlerts(filtered.slice(0, 3));
      }
    };

    fetchAlerts();
    return () => clearInterval(timer);
  }, [isOffline, user?.role]);

  return (
    <header className="bg-court-950/80 backdrop-blur-md border-b border-court-800/80 px-6 py-3 flex items-center justify-between sticky top-0 z-40">
      {/* Left Section: Institution Name */}
      <div className="flex items-center space-x-3">
        <div className="bg-gradient-to-br from-amber-500 to-amber-700 p-1.5 rounded-lg shadow-md">
          {/* Mock Court crest shape or icon */}
          <span className="text-white font-extrabold text-sm tracking-tighter">HC</span>
        </div>
        <div>
          <h1 className="text-sm font-bold text-slate-100 tracking-wide">HIGH COURT PATAN</h1>
          <p className="text-[10px] text-amber-500 font-medium tracking-widest uppercase">Digital Case & Admin Management</p>
        </div>
      </div>

      {/* Right Section: Time, System status, Alerts, and User Info */}
      <div className="flex items-center space-x-6">
        {/* Live Clock */}
        <div className="hidden md:flex items-center space-x-2 text-slate-400 bg-court-900/50 px-3 py-1.5 rounded-lg border border-court-800/40">
          <Clock className="w-3.5 h-3.5 text-amber-500" />
          <span className="text-xs font-mono tracking-wider">{time || '08:00:56 AM'}</span>
        </div>

        {/* Database Status Indicator */}
        <div className="flex items-center">
          {isOffline ? (
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-medium animate-pulse">
              <WifiOff className="w-3.5 h-3.5" />
              <span>Offline (Mock DB Active)</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-medium">
              <Wifi className="w-3.5 h-3.5" />
              <span>REST Server Online</span>
            </div>
          )}
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg bg-court-900/50 hover:bg-court-800 border border-court-800/40 text-slate-300 hover:text-slate-100 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-court-900 border border-court-800 rounded-xl shadow-2xl overflow-hidden z-50 animate-fade-in">
              <div className="px-4 py-3 bg-court-950 border-b border-court-800 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-200">Recent System Announcements</span>
                <span className="text-[10px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-mono">
                  {alerts.length} New
                </span>
              </div>
              <div className="divide-y divide-court-800 max-h-72 overflow-y-auto">
                {alerts.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">No active alerts found.</div>
                ) : (
                  alerts.map((alert) => (
                    <div key={alert._id} className="p-4 hover:bg-court-800/50 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded">
                          {alert.type}
                        </span>
                        <span className="text-[9px] text-slate-500">
                          {new Date(alert.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-200">{alert.title}</h4>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{alert.message}</p>
                    </div>
                  ))
                )}
              </div>
              <div className="px-4 py-2 bg-court-950 border-t border-court-800 text-center">
                <a href="#/notifications" onClick={() => setShowNotifications(false)} className="text-[10px] text-amber-500 hover:text-amber-400 font-semibold tracking-wide">
                  View All Notifications & Reminders
                </a>
              </div>
            </div>
          )}
        </div>

        {/* User Card */}
        {user && (
          <div className="flex items-center space-x-3 pl-4 border-l border-court-800/80">
            <div className="hidden lg:block text-right">
              <div className="text-xs font-bold text-slate-200">{user.fullName}</div>
              <div className="text-[10px] text-amber-500 font-medium tracking-wide uppercase">{user.role}</div>
            </div>
            <div className="bg-court-800 p-2 rounded-full border border-court-700">
              <User className="w-4 h-4 text-slate-300" />
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-lg bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-red-400 hover:text-red-300 transition-colors"
              title="Logout from Court Portal"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

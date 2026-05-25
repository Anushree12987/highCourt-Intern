import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api, getLocalData, saveLocalData, logOfflineActivity } from '../services/api';
import { Bell, Check, Clock, Volume2, ShieldAlert } from 'lucide-react';

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: string;
  targetRole: string;
  sender: string;
  readBy: string[];
  createdAt: string;
}

export const Notifications: React.FC = () => {
  const { user, isOffline } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      if (!isOffline) {
        const res = await api.get('/notifications');
        setNotifications(res.data);
      } else {
        const mockAlerts = getLocalData('mock_notifications');
        // Filter based on targetRole
        const filtered = mockAlerts.filter(
          n => n.targetRole === 'All' || n.targetRole === user?.role
        );
        setNotifications(filtered);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [isOffline, user?.role]);

  // Mark as read
  const handleMarkAsRead = async (id: string) => {
    if (!user) return;
    try {
      if (!isOffline) {
        await api.put(`/notifications/${id}/read`);
      } else {
        const mockAlerts = getLocalData('mock_notifications');
        const updated = mockAlerts.map(n => {
          if (n._id === id) {
            const reads = n.readBy || [];
            if (!reads.includes(user._id)) {
              reads.push(user._id);
            }
            return { ...n, readBy: reads };
          }
          return n;
        });
        saveLocalData('mock_notifications', updated);
        logOfflineActivity('Mark Alert Read', `Checked system notice ID: ${id}`);
      }
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'Deadline': return <Clock className="w-4 h-4 text-amber-500" />;
      case 'Meeting Alert': return <Bell className="w-4 h-4 text-purple-500" />;
      case 'System Update': return <ShieldAlert className="w-4 h-4 text-red-500" />;
      default: return <Volume2 className="w-4 h-4 text-blue-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[300px]">
        <div className="flex flex-col items-center space-y-2">
          <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-slate-400 font-mono">LOADING NOTIFICATIONS...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest font-mono">
          Communications
        </div>
        <h2 className="text-xl font-extrabold text-slate-100 tracking-wide mt-1">
          Court Broadcasts & Deadline Reminders
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          View system alerts, administrative directives, and hearing deadlines assigned to your clearance role.
        </p>
      </div>

      {/* Notifications Grid */}
      <div className="grid grid-cols-1 gap-4">
        {notifications.length === 0 ? (
          <div className="glass-panel p-8 text-center text-xs text-slate-500 italic">
            No active administrative notifications.
          </div>
        ) : (
          notifications.map((n) => {
            const isRead = user && n.readBy?.includes(user._id);
            return (
              <div 
                key={n._id} 
                className={`glass-panel p-5 border-court-800 transition-all flex items-start justify-between space-x-4 ${
                  isRead ? 'opacity-60 bg-court-950/20' : 'bg-court-900/40 hover:border-court-700/60'
                }`}
              >
                <div className="flex items-start space-x-3.5">
                  <div className="p-2.5 rounded-lg bg-court-950 border border-court-850 shrink-0">
                    {getIcon(n.type)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[9px] font-mono font-bold text-amber-500 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded">
                        {n.type}
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono">
                        {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <h3 className={`text-xs font-bold mt-2 ${isRead ? 'text-slate-300' : 'text-slate-100'}`}>
                      {n.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{n.message}</p>
                    <div className="mt-3 text-[10px] text-slate-500">
                      Issued By: <span className="text-slate-400 font-semibold">{n.sender}</span> | Target clearance: <span className="text-slate-400 uppercase font-bold font-mono">{n.targetRole}</span>
                    </div>
                  </div>
                </div>

                {!isRead ? (
                  <button
                    onClick={() => handleMarkAsRead(n._id)}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded bg-court-800 hover:bg-court-700 text-slate-200 text-[10px] font-bold uppercase tracking-wide transition-colors shrink-0"
                  >
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span>Acknowledge Notice</span>
                  </button>
                ) : (
                  <span className="text-[10px] text-slate-600 font-semibold italic flex items-center space-x-1 shrink-0">
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Acknowledged</span>
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

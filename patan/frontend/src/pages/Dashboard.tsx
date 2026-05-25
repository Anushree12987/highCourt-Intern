import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { api, getLocalData } from '../services/api';
import { 
  Scale, 
  Clock, 
  CheckCircle, 
  Users, 
  TrendingUp, 
  Calendar, 
  AlertTriangle,
  FileText
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';

export const Dashboard: React.FC = () => {
  const { user, isOffline } = useAuth();
  const [metrics, setMetrics] = useState({
    totalCases: 0,
    pendingCases: 0,
    scheduledCases: 0,
    resolvedCases: 0,
    totalStaff: 0
  });
  const [chartData, setChartData] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (!isOffline) {
          const res = await api.get('/dashboard');
          setMetrics(res.data.metrics);
          setChartData(res.data.weeklyActivity);
          setLogs(res.data.recentLogs);
        } else {
          // Mock data logic
          const mockCases = getLocalData('mock_cases');
          const mockStaff = getLocalData('mock_staff');
          const mockLogs = getLocalData('mock_logs');

          const total = mockCases.length;
          const pending = mockCases.filter(c => c.status === 'Pending').length;
          const scheduled = mockCases.filter(c => c.status === 'Hearing Scheduled').length;
          const resolved = mockCases.filter(c => c.status === 'Resolved').length;

          setMetrics({
            totalCases: total,
            pendingCases: pending,
            scheduledCases: scheduled,
            resolvedCases: resolved,
            totalStaff: mockStaff.length
          });

          setChartData([
            { day: 'Sun', casesFiled: 4, hearingsHeld: 3, activities: 12 },
            { day: 'Mon', casesFiled: 8, hearingsHeld: 6, activities: 24 },
            { day: 'Tue', casesFiled: 11, hearingsHeld: 9, activities: 35 },
            { day: 'Wed', casesFiled: 5, hearingsHeld: 8, activities: 19 },
            { day: 'Thu', casesFiled: 9, hearingsHeld: 12, activities: 28 },
            { day: 'Fri', casesFiled: total, hearingsHeld: scheduled + resolved, activities: 32 },
            { day: 'Sat', casesFiled: 2, hearingsHeld: 1, activities: 5 }
          ]);

          setLogs(mockLogs.slice(0, 8));
        }
      } catch (err) {
        console.error('Error fetching dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isOffline]);

  const metricCards = [
    { title: 'Total Registered Cases', val: metrics.totalCases, icon: Scale, color: 'text-blue-500 bg-blue-500/10' },
    { title: 'Pending File Review', val: metrics.pendingCases, icon: Clock, color: 'text-amber-500 bg-amber-500/10' },
    { title: 'Scheduled Hearings', val: metrics.scheduledCases, icon: Calendar, color: 'text-purple-500 bg-purple-500/10' },
    { title: 'Resolved Verdicts', val: metrics.resolvedCases, icon: CheckCircle, color: 'text-emerald-500 bg-emerald-500/10' },
    { title: 'Active Registrar Staff', val: metrics.totalStaff, icon: Users, color: 'text-pink-500 bg-pink-500/10' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-8 h-8 border-3 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs text-slate-400 font-mono tracking-widest">COMPILE INDEX STATISTICS...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest font-mono">
          Patan Judiciary Center
        </div>
        <h2 className="text-xl font-extrabold text-slate-100 tracking-wide mt-1">
          Internal Command & Records Dashboard
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Welcome back, <span className="text-slate-200 font-semibold">{user?.fullName}</span>. Access clearance: <span className="text-amber-500 font-semibold uppercase">{user?.role}</span>.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {metricCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="glass-panel p-4.5 border-court-800/80 bg-court-900/40 relative overflow-hidden flex flex-col justify-between">
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide leading-tight">
                  {card.title}
                </span>
                <div className={`p-1.5 rounded-lg border border-court-800/80 ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline space-x-2">
                <span className="text-2xl font-extrabold text-slate-100 font-mono">{card.val}</span>
                <span className="text-[9px] text-slate-500">records</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Graphs & Audits Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Chart */}
        <div className="lg:col-span-2">
          <Card
            title="Weekly Judicial & System Activity"
            subtitle="Filing metrics, hearings scheduled, and registrar portal activity logs"
            icon={<TrendingUp className="w-4.5 h-4.5" />}
          >
            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#223351" opacity={0.3} />
                  <XAxis dataKey="day" stroke="#6d91c1" fontSize={10} tickLine={false} />
                  <YAxis stroke="#6d91c1" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0d131e',
                      borderColor: '#223351',
                      borderRadius: '8px',
                      fontSize: '11px'
                    }}
                  />
                  <Line type="monotone" dataKey="casesFiled" name="Cases Filed" stroke="#f59e0b" strokeWidth={2.5} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="hearingsHeld" name="Hearings" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="activities" name="Admin Action" stroke="#a0b7d7" strokeWidth={1.5} strokeDasharray="3 3" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* System Alerts / Announcements */}
        <div>
          <Card
            title="Security Audit & Compliance Logs"
            subtitle="Real-time session logging and data mutations monitoring"
            icon={<AlertTriangle className="w-4.5 h-4.5 text-amber-500" />}
          >
            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {logs.map((log, idx) => (
                <div key={idx} className="p-3 bg-court-950/60 border border-court-800/40 rounded-lg text-[11px] leading-relaxed">
                  <div className="flex items-center justify-between font-mono text-[9px] text-slate-500 mb-1.5">
                    <span className="text-slate-300 font-bold bg-court-800 px-1.5 py-0.5 rounded">
                      {log.username} ({log.role})
                    </span>
                    <span>{new Date(log.createdAt).toLocaleTimeString()}</span>
                  </div>
                  <div className="text-slate-200 font-bold mb-0.5">{log.action}</div>
                  <div className="text-slate-400">{log.details}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* Footnote / Disclaimer */}
      <div className="glass-panel p-4 bg-amber-500/5 border-amber-500/10 flex items-start space-x-3 text-xs leading-relaxed text-amber-500/80">
        <FileText className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold uppercase tracking-wider text-amber-500 block mb-0.5">Judicial Integrity Directive</span>
          You are authenticated on an official Government of Nepal portal. Every file read, document upload, and audit modification is logged under IP address <span className="font-mono bg-amber-500/10 px-1.5 py-0.5 rounded text-amber-400">127.0.0.1</span>. Ensure compliance with Nepal Court Management Act guidelines.
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { User, Mail, ShieldAlert, BadgeCheck, Network, FolderKanban } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user } = useAuth();

  if (!user) return null;

  const clearanceMatrix: Record<string, { level: string; access: string[] }> = {
    'Admin': { level: 'Level 5 (Complete Access)', access: ['Register Case Files', 'Update Case Status', 'Manage System Staff', 'Access Activity Logs', 'Edit System Parameters'] },
    'IT Officer': { level: 'Level 4 (System Access)', access: ['Register Case Files', 'Update Case Status', 'Manage System Staff', 'Audit Security Controls', 'Reset System Databases'] },
    'Registrar': { level: 'Level 4 (Judicial Access)', access: ['Register Case Files', 'Update Case Status', 'Add Staff records', 'Compile Coordination Minutes', 'Generate Print summaries'] },
    'Staff': { level: 'Level 2 (Records Access)', access: ['View Case Registry', 'Search Files', 'Modify Case Details', 'Receive broadcast alerts'] },
    'Frontend Developer Intern': { level: 'Level 1 (Evaluation Sandbox)', access: ['Inspect dashboard metrics', 'Audit UI component states', 'Write mock-up reports', 'Review developer logs'] }
  };

  const currentClearance = clearanceMatrix[user.role] || { level: 'Level 1 (Guest)', access: ['Read Only'] };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest font-mono">
          Employee Accounts
        </div>
        <h2 className="text-xl font-extrabold text-slate-100 tracking-wide mt-1">
          Official Staff Profile
        </h2>
        <p className="text-xs text-slate-400 mt-0.5 font-sans">
          Verify your active clearance levels, account metadata, and authorized operations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <Card className="text-center flex flex-col items-center py-8">
            <div className="w-24 h-24 rounded-full bg-court-950 border border-court-800 flex items-center justify-center relative shadow-inner">
              <User className="w-12 h-12 text-slate-400" />
              <div className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-court-900" title="System Active"></div>
            </div>

            <h3 className="text-sm font-bold text-slate-100 mt-4 uppercase tracking-wide">{user.fullName}</h3>
            <p className="text-[10px] text-amber-500 font-semibold tracking-widest uppercase mt-0.5">{user.role}</p>
            
            <div className="w-full border-t border-court-800/80 my-6 pt-4 text-xs text-left space-y-3">
              <div className="flex items-center space-x-2.5 text-slate-400">
                <Network className="w-4 h-4 text-slate-500 shrink-0" />
                <span>Department: <strong className="text-slate-350">{user.department}</strong></span>
              </div>
              <div className="flex items-center space-x-2.5 text-slate-400">
                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                <span className="truncate">Email: <strong className="text-slate-350">{user.email}</strong></span>
              </div>
              <div className="flex items-center space-x-2.5 text-slate-400">
                <FolderKanban className="w-4 h-4 text-slate-500 shrink-0" />
                <span>System Username: <strong className="text-slate-350 font-mono">{user.username}</strong></span>
              </div>
            </div>
          </Card>
        </div>

        {/* Clearance Card */}
        <div className="lg:col-span-2 space-y-6">
          <Card
            title="Judicial Security Clearance Matrix"
            subtitle="Review your assigned capabilities under the Nepal Court digitalization directives."
            icon={<BadgeCheck className="w-4.5 h-4.5 text-emerald-500" />}
          >
            <div className="space-y-4 text-xs font-sans">
              <div className="p-4 bg-court-950/60 border border-court-800 rounded-lg">
                <span className="text-[10px] text-slate-500 block uppercase tracking-wider mb-1">Clearance Level</span>
                <span className="text-sm font-extrabold text-slate-200">{currentClearance.level}</span>
              </div>

              <div>
                <h4 className="font-bold text-slate-300 uppercase tracking-wider mb-2.5">Clearance Capabilities</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                  {currentClearance.access.map((capability, idx) => (
                    <div key={idx} className="flex items-center space-x-2 p-2 bg-court-950/40 border border-court-850 rounded text-slate-300">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></div>
                      <span>{capability}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-court-800 flex items-start space-x-3 text-[10px] leading-relaxed text-slate-500">
                <ShieldAlert className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-slate-400 uppercase tracking-wider">Access Integrity notice</span>
                  Clearance rules are checked on both client navigation paths and REST APIs controllers. Disabling Javascript or rewriting HTTP request tokens triggers an alert to the IT Section Chief dashboard.
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

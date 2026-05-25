import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, 
  Scale, 
  Users, 
  FileText, 
  Bell, 
  Settings, 
  User, 
  ShieldAlert
} from 'lucide-react';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath, onNavigate }) => {
  const { user } = useAuth();

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: 'dashboard', roles: ['Admin', 'IT Officer', 'Registrar', 'Staff', 'Frontend Developer Intern'] },
    { name: 'Case Files', icon: Scale, path: 'cases', roles: ['Admin', 'IT Officer', 'Registrar', 'Staff', 'Frontend Developer Intern'] },
    { name: 'Staff Records', icon: Users, path: 'staff', roles: ['Admin', 'IT Officer', 'Registrar', 'Staff'] },
    { name: 'Meetings & Reports', icon: FileText, path: 'reports', roles: ['Admin', 'IT Officer', 'Registrar', 'Staff', 'Frontend Developer Intern'] },
    { name: 'Alert Center', icon: Bell, path: 'notifications', roles: ['Admin', 'IT Officer', 'Registrar', 'Staff', 'Frontend Developer Intern'] },
    { name: 'Profile Account', icon: User, path: 'profile', roles: ['Admin', 'IT Officer', 'Registrar', 'Staff', 'Frontend Developer Intern'] },
    { name: 'System Settings', icon: Settings, path: 'settings', roles: ['Admin', 'IT Officer', 'Registrar'] },
  ];

  const filteredItems = menuItems.filter(item => user && item.roles.includes(user.role));

  return (
    <aside className="w-64 bg-court-950/60 backdrop-blur-md border-r border-court-800/80 flex flex-col justify-between h-[calc(100vh-65px)] sticky top-[65px] select-none">
      {/* Top Menu Links */}
      <div className="px-4 py-6">
        <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold px-3 mb-4">
          Core Modules
        </div>
        <nav className="space-y-1.5">
          {filteredItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentPath === item.path;

            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'bg-court-800 border-l-4 border-amber-500 text-slate-100 shadow-md shadow-court-950/20'
                    : 'text-slate-400 hover:bg-court-900/60 hover:text-slate-200 border-l-4 border-transparent'
                }`}
              >
                <IconComponent className={`w-4.5 h-4.5 ${isActive ? 'text-amber-500' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Security / Confidentiality Notice */}
      <div className="p-4 border-t border-court-800/60 bg-court-950/40">
        <div className="glass-panel p-3 border-red-950/20 bg-red-950/5">
          <div className="flex items-start space-x-2 text-[10px] text-slate-400">
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-300">CONFIDENTIALITY</span>
              <p className="mt-0.5 leading-relaxed text-[9px] text-slate-500">
                Official court records. Unauthorized copying, downloading or logs access is strictly prohibited under Nepal Judicial Security Guidelines.
              </p>
            </div>
          </div>
        </div>
        <div className="mt-3 flex justify-center text-[10px] text-slate-600 font-mono">
          <span>v1.2.0 (Stable)</span>
        </div>
      </div>
    </aside>
  );
};

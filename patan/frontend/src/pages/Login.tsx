import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Lock, User, Eye, EyeOff, AlertTriangle } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const { login } = useAuth();
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Form Validations
    if (!username.trim()) {
      setError('Username is required.');
      return;
    }
    if (!password || password.length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }

    setIsSubmitting(true);
    const success = await login(username, password);
    setIsSubmitting(false);

    if (success) {
      onLoginSuccess();
    } else {
      setError('Authentication failed. Invalid username or security credentials.');
    }
  };

  const handleQuickLogin = (roleUser: string, rolePass: string) => {
    setUsername(roleUser);
    setPassword(rolePass);
    setError(null);
  };

  const quickRoles = [
    { label: 'Admin', user: 'admin', pass: 'admin123' },
    { label: 'IT Officer', user: 'itofficer', pass: 'it1234' },
    { label: 'Registrar', user: 'registrar', pass: 'reg1234' },
    { label: 'Staff', user: 'staff', pass: 'staff123' },
    { label: 'Intern', user: 'intern', pass: 'intern123' }
  ];

  return (
    <div className="min-h-screen bg-court-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Graphic Accents */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-court-800/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-amber-500/5 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md animate-fade-in relative z-10">
        {/* Emblem/Crest Mockup */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-700 rounded-full p-0.5 shadow-xl flex items-center justify-center border border-amber-400/20 mb-3">
            <div className="w-full h-full bg-court-950 rounded-full flex items-center justify-center">
              <Shield className="w-7 h-7 text-amber-500" />
            </div>
          </div>
          <h2 className="text-xl font-bold tracking-wide text-slate-100 text-center">HIGH COURT, PATAN</h2>
          <p className="text-xs text-amber-500 font-semibold uppercase tracking-widest mt-1 text-center">
            Digital Administrative Management System
          </p>
        </div>

        {/* Login Box */}
        <div className="glass-panel p-8 border-court-800/80 bg-court-900/60 shadow-2xl">
          <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-6 text-center">
            Secure Staff Login
          </h3>

          {error && (
            <div className="mb-5 p-3 rounded-lg bg-red-950/20 border border-red-900/50 flex items-start space-x-2 text-xs text-red-400 animate-pulse">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Username / Email ID
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter employee username"
                  className="w-full pl-10 glass-input text-xs"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                Access Password
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter secure password"
                  className="w-full pl-10 pr-10 glass-input text-xs"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-6 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs tracking-wider uppercase transition-all shadow-lg hover:shadow-amber-500/10 disabled:opacity-50"
            >
              {isSubmitting ? 'Verifying Credentials...' : 'Authenticate Login'}
            </button>
          </form>
        </div>

        {/* Quick Login Helper Panel */}
        <div className="glass-panel mt-6 p-4 border-court-800/40 bg-court-950/40">
          <span className="block text-[9px] font-extrabold text-slate-500 uppercase tracking-wider mb-2 text-center">
            Evaluator Portal / Quick Demo Credentials
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {quickRoles.map((role) => (
              <button
                key={role.label}
                onClick={() => handleQuickLogin(role.user, role.pass)}
                className="py-1 px-2 text-[10px] font-semibold text-slate-400 hover:text-amber-500 bg-court-900 border border-court-800/60 rounded hover:border-amber-500/40 text-center truncate transition-all"
              >
                {role.label}
              </button>
            ))}
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div className="mt-8 text-center text-[10px] text-slate-500 leading-relaxed font-mono">
          <p>© 2026 Supreme Court & High Court Patan, Nepal.</p>
          <p className="mt-0.5 text-slate-600">Administrative Portal — Authorized System Logins Only.</p>
        </div>
      </div>
    </div>
  );
};

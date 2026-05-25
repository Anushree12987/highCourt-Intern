import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/common/Card';
import { Shield, Key, Eye, ToggleLeft, ToggleRight, CheckSquare, Save } from 'lucide-react';
import { logOfflineActivity } from '../services/api';

export const Settings: React.FC = () => {
  const { user, isOffline, refreshHealth } = useAuth();
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  
  // Settings Form States
  const [sessionTimeout, setSessionTimeout] = useState<string>('30');
  const [logLevel, setLogLevel] = useState<string>('Audit Only');
  const [encryptionEnabled, setEncryptionEnabled] = useState<boolean>(true);
  const [mfaEnabled, setMfaEnabled] = useState<boolean>(false);

  // Security Checklist
  const [checkedRules, setCheckedRules] = useState({
    rule1: true,
    rule2: true,
    rule3: false,
    rule4: true,
    rule5: false
  });

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    if (isOffline) {
      logOfflineActivity('Update Settings', 'Modified portal security controls and audit session limits.');
    }
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page Header */}
      <div>
        <div className="text-[10px] text-amber-500 font-bold uppercase tracking-widest font-mono">
          Administration
        </div>
        <h2 className="text-xl font-extrabold text-slate-100 tracking-wide mt-1">
          System Security & Parameter Controls
        </h2>
        <p className="text-xs text-slate-400 mt-0.5">
          Configure JWT session timeout limits, toggle logging mechanisms, and review legal confidentiality guidelines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portal settings */}
        <div className="lg:col-span-2 space-y-6">
          <Card
            title="Portal Access Controls"
            subtitle="Parameters governing secure authentication sessions and REST endpoints health."
            icon={<Key className="w-4.5 h-4.5 text-amber-500" />}
          >
            {saveSuccess && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded text-xs font-semibold">
                Portal configuration changes saved to database logs successfully.
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    JWT Session Expiration (Minutes)
                  </label>
                  <select
                    value={sessionTimeout}
                    onChange={(e) => setSessionTimeout(e.target.value)}
                    className="w-full glass-input text-xs"
                  >
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes (Recommended)</option>
                    <option value="60">60 Minutes</option>
                    <option value="120">120 Minutes</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Portal Error Logging Level
                  </label>
                  <select
                    value={logLevel}
                    onChange={(e) => setLogLevel(e.target.value)}
                    className="w-full glass-input text-xs"
                  >
                    <option value="None">None</option>
                    <option value="Audit Only">Audit Only (Compliance)</option>
                    <option value="Verbose">Verbose Debug (Developer)</option>
                    <option value="Full Crash Stack">Full Crash Stack</option>
                  </select>
                </div>
              </div>

              {/* Toggles */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between p-3 bg-court-950/60 border border-court-850 rounded-lg">
                  <div>
                    <h4 className="font-bold text-slate-200">AES-256 Case Files Encryption</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Encrypt documents stored in MongoDB bucket attachments.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEncryptionEnabled(!encryptionEnabled)}
                    className="text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    {encryptionEnabled ? (
                      <ToggleRight className="w-9 h-9 text-amber-500" />
                    ) : (
                      <ToggleLeft className="w-9 h-9 text-slate-600" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-court-950/60 border border-court-850 rounded-lg">
                  <div>
                    <h4 className="font-bold text-slate-200">National ID Single Sign-On (SSO)</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">Enforce Nepal SMS-SSO tokens on IT officer logs.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMfaEnabled(!mfaEnabled)}
                    className="text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    {mfaEnabled ? (
                      <ToggleRight className="w-9 h-9 text-amber-500" />
                    ) : (
                      <ToggleLeft className="w-9 h-9 text-slate-600" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-court-950/60 border border-court-850 rounded-lg">
                  <div>
                    <h4 className="font-bold text-slate-200">Connection Mode (Health Monitor)</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {isOffline 
                        ? 'REST connection is offline. Running in local simulation backup.' 
                        : 'Active connection to MongoDB Express.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={refreshHealth}
                    className="px-3 py-1.5 bg-court-800 border border-court-750 text-[10px] font-bold uppercase rounded text-amber-500 hover:bg-court-700 transition-colors"
                  >
                    Ping Server
                  </button>
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button
                  type="submit"
                  className="flex items-center space-x-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg font-bold uppercase"
                >
                  <Save className="w-4 h-4 text-slate-950" />
                  <span>Save Parameters</span>
                </button>
              </div>
            </form>
          </Card>
        </div>

        {/* Security Checklist (LO10) */}
        <div>
          <Card
            title="Confidentiality Policy Checklist"
            subtitle="Security rules (LO10) for maintaining government data integrity during developer access."
            icon={<Shield className="w-4.5 h-4.5 text-amber-500" />}
          >
            <div className="space-y-4 text-xs">
              <p className="text-slate-400 leading-relaxed text-[11px]">
                IT officers and developer interns must review and sign these security guidelines daily:
              </p>

              <div className="space-y-3 pt-2">
                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={checkedRules.rule1}
                    onChange={(e) => setCheckedRules({ ...checkedRules, rule1: e.target.checked })}
                    className="mt-1 rounded bg-court-950 border-court-800 text-amber-500 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-bold text-slate-200 group-hover:text-slate-100 transition-colors">Clear text logs check</span>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">No JWT keys, database URLs or employee passwords should exist in version control files.</p>
                  </div>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={checkedRules.rule2}
                    onChange={(e) => setCheckedRules({ ...checkedRules, rule2: e.target.checked })}
                    className="mt-1 rounded bg-court-950 border-court-800 text-amber-500 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-bold text-slate-200 group-hover:text-slate-100 transition-colors">Role clearance check</span>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">Admin controls and deletion paths must enforce server-side JWT verification checks.</p>
                  </div>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={checkedRules.rule3}
                    onChange={(e) => setCheckedRules({ ...checkedRules, rule3: e.target.checked })}
                    className="mt-1 rounded bg-court-950 border-court-800 text-amber-500 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-bold text-slate-200 group-hover:text-slate-100 transition-colors">IP logs verification</span>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">Verify that the MongoDB ActivityLog records every insert, edit, and audit purge event.</p>
                  </div>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={checkedRules.rule4}
                    onChange={(e) => setCheckedRules({ ...checkedRules, rule4: e.target.checked })}
                    className="mt-1 rounded bg-court-950 border-court-800 text-amber-500 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-bold text-slate-200 group-hover:text-slate-100 transition-colors">Environment separation</span>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">Sandbox configurations and mockup databases must be disconnected during live deployment stages.</p>
                  </div>
                </label>

                <label className="flex items-start space-x-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={checkedRules.rule5}
                    onChange={(e) => setCheckedRules({ ...checkedRules, rule5: e.target.checked })}
                    className="mt-1 rounded bg-court-950 border-court-800 text-amber-500 focus:ring-amber-500"
                  />
                  <div>
                    <span className="font-bold text-slate-200 group-hover:text-slate-100 transition-colors">Confidentiality compliance</span>
                    <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">Case briefs, defendants records, and witness directories are protected by Nepal Court secrecy rules.</p>
                  </div>
                </label>
              </div>

              <div className="pt-3 border-t border-court-800 text-[10px] text-slate-500 leading-relaxed font-mono">
                Security level: ENFORCED. Clearance violation triggers audit warnings to IT registrar dashboard.
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

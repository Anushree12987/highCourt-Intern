import React from 'react';
import { AlertCircle, ArrowLeft } from 'lucide-react';

interface ErrorPageProps {
  onBackToDashboard: () => void;
  type?: '404' | '403';
}

export const ErrorPage: React.FC<ErrorPageProps> = ({
  onBackToDashboard,
  type = '404'
}) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[450px] p-6 text-center animate-fade-in font-sans">
      <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-full mb-4.5">
        <AlertCircle className="w-12 h-12" />
      </div>

      <h2 className="text-xl font-bold tracking-wide text-slate-100">
        {type === '403' ? 'Clearance Access Denied (403)' : 'Page File Not Found (404)'}
      </h2>
      
      <p className="text-xs text-slate-400 mt-2 max-w-md leading-relaxed">
        {type === '403' 
          ? 'You do not have authorization clearance to view this module. Unauthorized access events are logged by IT systems.'
          : 'The administrative URL you requested does not exist on the High Court Patan Portal.'}
      </p>

      <button
        onClick={onBackToDashboard}
        className="mt-6 flex items-center space-x-2 px-4 py-2 border border-court-800 hover:border-amber-500/40 text-slate-300 hover:text-amber-500 text-xs font-bold uppercase rounded-lg transition-all"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </button>
    </div>
  );
};

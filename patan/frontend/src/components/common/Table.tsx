import React from 'react';

interface TableProps {
  headers: string[];
  loading?: boolean;
  children: React.ReactNode;
  className?: string;
  emptyMessage?: string;
  rowCount?: number;
}

export const Table: React.FC<TableProps> = ({
  headers,
  loading = false,
  children,
  className = '',
  emptyMessage = 'No matching records found in systems.',
  rowCount = 0
}) => {
  return (
    <div className={`w-full overflow-hidden border border-court-800/80 rounded-xl bg-court-950/20 ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-court-950/80 border-b border-court-800 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              {headers.map((header, index) => (
                <th key={index} className="px-6 py-4 font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-court-800/60 text-xs">
            {loading ? (
              <tr>
                <td colSpan={headers.length} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    {/* Spinner */}
                    <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-slate-400 font-medium">Fetching administrative records...</span>
                  </div>
                </td>
              </tr>
            ) : rowCount === 0 ? (
              <tr>
                <td colSpan={headers.length} className="px-6 py-12 text-center text-slate-500 font-medium italic">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

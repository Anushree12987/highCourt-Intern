import React from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
  headerAction?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  title,
  subtitle,
  children,
  className = '',
  icon,
  headerAction
}) => {
  return (
    <div className={`glass-card p-6 shadow-lg shadow-court-950/20 ${className}`}>
      {(title || subtitle || icon || headerAction) && (
        <div className="flex items-center justify-between border-b border-court-800/40 pb-4 mb-4">
          <div className="flex items-center space-x-3">
            {icon && <div className="text-amber-500">{icon}</div>}
            <div>
              {title && <h3 className="text-sm font-bold text-slate-100 tracking-wide">{title}</h3>}
              {subtitle && <p className="text-[10px] text-slate-400 mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
};

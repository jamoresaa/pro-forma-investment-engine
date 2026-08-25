import type { ReactNode } from 'react';

export function Card({
  title,
  subtitle,
  children,
  icon,
  className = '',
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>
      {title && (
        <div className="px-5 pt-4 pb-3 border-b border-slate-100 flex items-start gap-3">
          {icon && <div className="text-slate-400 mt-0.5">{icon}</div>}
          <div>
            <h3 className="text-sm font-semibold text-slate-800 tracking-wide">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

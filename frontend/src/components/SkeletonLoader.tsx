import React from 'react';

export const SkeletonTable: React.FC<{ rows?: number; columns?: number }> = ({
  rows = 5,
  columns = 5
}) => {
  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40 p-4">
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="flex items-center gap-4 animate-pulse">
            {Array.from({ length: columns }).map((_, cIdx) => (
              <div
                key={cIdx}
                className="h-5 bg-slate-800/60 rounded-lg"
                style={{ width: `${Math.floor(100 / columns)}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export const SkeletonCard: React.FC = () => {
  return (
    <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/50 animate-pulse space-y-4">
      <div className="h-4 bg-slate-800 w-1/3 rounded-lg" />
      <div className="h-8 bg-slate-800 w-2/3 rounded-lg" />
      <div className="h-3 bg-slate-800 w-1/2 rounded-lg" />
    </div>
  );
};

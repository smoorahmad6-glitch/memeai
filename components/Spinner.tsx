import React from 'react';

export const Spinner: React.FC = () => (
  <div className="flex flex-col items-center justify-center p-8 space-y-4">
    <div className="relative w-16 h-16">
      <div className="absolute top-0 left-0 w-full h-full border-4 border-slate-700 rounded-full"></div>
      <div className="absolute top-0 left-0 w-full h-full border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
    </div>
    <p className="text-slate-400 animate-pulse text-sm">جاري عصر المخ الإلكتروني...</p>
  </div>
);

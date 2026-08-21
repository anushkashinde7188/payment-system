import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ text = 'Loading...', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-3 py-6">
      <div className="relative">
        <Loader2 className={`${sizeClasses[size]} text-purple-500 animate-spin`} />
        <div className="absolute inset-0 blur-md bg-purple-500/30 rounded-full animate-pulse"></div>
      </div>
      {text && <p className="text-sm font-medium text-slate-300 animate-pulse">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;

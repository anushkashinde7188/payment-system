import React from 'react';
import { CheckCircle2, X } from 'lucide-react';

const SuccessMessage = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4 text-emerald-300 flex items-start space-x-3 text-sm animate-fade-in my-3">
      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
      <div className="flex-1 font-medium">{message}</div>
      {onClose && (
        <button
          onClick={onClose}
          className="text-emerald-400 hover:text-emerald-200 transition-colors p-0.5 rounded-lg hover:bg-emerald-500/20"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default SuccessMessage;

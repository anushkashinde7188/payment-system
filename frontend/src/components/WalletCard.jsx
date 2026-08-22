import React, { useState } from 'react';
import { Eye, EyeOff, Copy, Check, Wallet, ArrowUpRight, Plus, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const WalletCard = () => {
  const { user } = useAuth();
  const [showBalance, setShowBalance] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopyUpi = () => {
    if (user?.upiId) {
      navigator.clipboard.writeText(user.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const balance = user?.balance ?? 0;

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900/80 via-slate-900 to-slate-900 border border-purple-500/30 p-6 shadow-glow transition-all">
      {/* Decorative Background Accents */}
      <div className="absolute -top-12 -right-12 w-44 h-44 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-12 -left-12 w-44 h-44 bg-cyan-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="relative z-10 space-y-6">
        {/* Top bar: Wallet header & MPIN Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-purple-300">
            <div className="p-2 bg-purple-500/20 rounded-xl border border-purple-500/30">
              <Wallet className="w-5 h-5 text-purple-400" />
            </div>
            <span className="text-sm font-semibold tracking-wide text-slate-300 uppercase">RupeeGo Wallet</span>
          </div>

          {user?.hasMpinSet ? (
            <div className="flex items-center space-x-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-3 py-1 rounded-full text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>MPIN Active</span>
            </div>
          ) : (
            <Link
              to="/setup-mpin"
              className="flex items-center space-x-1 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30 px-3 py-1 rounded-full text-xs font-medium transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Setup MPIN</span>
            </Link>
          )}
        </div>

        {/* Balance Display */}
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-400">Available Balance</p>
          <div className="flex items-center space-x-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {showBalance ? `₹${Number(balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '₹ • • • • • •'}
            </h2>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="p-2 text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-xl transition-all border border-slate-700/50"
              title={showBalance ? "Hide Balance" : "Show Balance"}
            >
              {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* UPI ID & Quick Actions */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-2 bg-slate-950/60 px-3.5 py-2 rounded-xl border border-slate-800">
            <span className="text-xs text-slate-400 font-medium">UPI ID:</span>
            <span className="text-xs font-mono font-semibold text-cyan-400">{user?.upiId || 'Not assigned'}</span>
            {user?.upiId && (
              <button
                onClick={handleCopyUpi}
                className="ml-1 p-1 text-slate-400 hover:text-cyan-400 transition-colors"
                title="Copy UPI ID"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Link
              to="/add-money"
              className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-purple-900/40 transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Money</span>
            </Link>

            <Link
              to="/send-money"
              className="flex-1 sm:flex-none flex items-center justify-center space-x-1.5 px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-semibold shadow-md shadow-cyan-900/40 transition-all hover:scale-105 active:scale-95"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Send Money</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WalletCard;

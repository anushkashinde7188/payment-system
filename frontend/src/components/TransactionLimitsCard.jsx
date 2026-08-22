import React, { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, Zap, Calendar, Clock, AlertCircle, RefreshCw } from 'lucide-react';
import { getTransactionLimits } from '../services/transactionService';

const TransactionLimitsCard = ({ refreshTrigger = 0 }) => {
  const [limits, setLimits] = useState({
    daily: { limit: 10000, used: 0, remaining: 10000 },
    monthly: { limit: 50000, used: 0, remaining: 50000 },
    singleTransaction: { limit: 5000 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLimits = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getTransactionLimits();
      if (data && data.daily && data.monthly) {
        setLimits(data);
      }
    } catch (err) {
      console.error('Failed to load transaction limits:', err);
      setError('Unable to load current limits');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLimits();
  }, [fetchLimits, refreshTrigger]);

  const dailyPercent = Math.min(
    100,
    Math.round(((limits.daily.used || 0) / (limits.daily.limit || 10000)) * 100)
  );

  const monthlyPercent = Math.min(
    100,
    Math.round(((limits.monthly.used || 0) / (limits.monthly.limit || 50000)) * 100)
  );

  const getProgressColor = (percent) => {
    if (percent >= 90) return 'from-rose-500 to-red-600 shadow-rose-500/30';
    if (percent >= 70) return 'from-amber-400 to-orange-500 shadow-amber-500/30';
    return 'from-cyan-400 to-purple-600 shadow-cyan-500/30';
  };

  return (
    <div className="relative overflow-hidden rounded-2xl glass-card border border-slate-800 p-6 space-y-6 shadow-xl transition-all">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-tr from-purple-600/20 to-cyan-500/20 rounded-xl border border-purple-500/30 text-cyan-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">Transaction Limits & Safety</h3>
            <p className="text-[11px] text-slate-400">Enforced in real-time under Indian Standard Time (IST)</p>
          </div>
        </div>

        <div className="flex items-center space-x-2 self-start sm:self-auto">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/30 flex items-center space-x-1">
            <Zap className="w-3 h-3 text-cyan-400" />
            <span>Single Limit: ₹{limits.singleTransaction.limit.toLocaleString('en-IN')}</span>
          </span>

          <button
            onClick={fetchLimits}
            disabled={loading}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Refresh Limits"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center space-x-2 text-red-400 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Progress Bars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Daily Limit Card */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-white">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Daily Transfer Limit</span>
            </div>
            <span className="text-[11px] font-mono font-bold text-cyan-400">
              {dailyPercent}% Used
            </span>
          </div>

          {/* Amount Figures */}
          <div className="flex items-baseline justify-between text-xs">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Spent: </span>
              <span className="font-bold text-white font-mono">
                ₹{limits.daily.used.toLocaleString('en-IN')}
              </span>
              <span className="text-slate-500 text-[11px]"> / ₹{limits.daily.limit.toLocaleString('en-IN')}</span>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Remaining: </span>
              <span className="font-bold text-emerald-400 font-mono">
                ₹{limits.daily.remaining.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Visual Progress Bar */}
          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${getProgressColor(dailyPercent)} transition-all duration-700 ease-out shadow-sm`}
              style={{ width: `${dailyPercent}%` }}
            ></div>
          </div>

          <p className="text-[10px] text-slate-500 flex items-center justify-between pt-1">
            <span>Quota: ₹10,000 / day</span>
            <span className="text-slate-400">Resets midnight (00:00 IST)</span>
          </p>
        </div>

        {/* Monthly Limit Card */}
        <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-white">
              <Calendar className="w-4 h-4 text-purple-400" />
              <span>Monthly Transfer Limit</span>
            </div>
            <span className="text-[11px] font-mono font-bold text-purple-400">
              {monthlyPercent}% Used
            </span>
          </div>

          {/* Amount Figures */}
          <div className="flex items-baseline justify-between text-xs">
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Spent: </span>
              <span className="font-bold text-white font-mono">
                ₹{limits.monthly.used.toLocaleString('en-IN')}
              </span>
              <span className="text-slate-500 text-[11px]"> / ₹{limits.monthly.limit.toLocaleString('en-IN')}</span>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Remaining: </span>
              <span className="font-bold text-emerald-400 font-mono">
                ₹{limits.monthly.remaining.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Visual Progress Bar */}
          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${getProgressColor(monthlyPercent)} transition-all duration-700 ease-out shadow-sm`}
              style={{ width: `${monthlyPercent}%` }}
            ></div>
          </div>

          <p className="text-[10px] text-slate-500 flex items-center justify-between pt-1">
            <span>Quota: ₹50,000 / month</span>
            <span className="text-slate-400">Resets 1st of month (IST)</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TransactionLimitsCard;

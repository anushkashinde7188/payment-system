import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Send,
  Phone,
  AtSign,
  Lock,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Calendar,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { sendMoney, getTransactionLimits } from '../services/transactionService';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';

const SendMoney = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('phone'); // 'phone' or 'upi'
  const [receiverIdentifier, setReceiverIdentifier] = useState('');
  const [amount, setAmount] = useState('');
  const [mpin, setMpin] = useState('');

  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [loading, setLoading] = useState(false);

  // Limits State
  const [limits, setLimits] = useState({
    daily: { limit: 10000, used: 0, remaining: 10000 },
    monthly: { limit: 50000, used: 0, remaining: 50000 },
    singleTransaction: { limit: 5000 },
  });
  const [loadingLimits, setLoadingLimits] = useState(true);

  const fetchLimits = useCallback(async () => {
    try {
      setLoadingLimits(true);
      const data = await getTransactionLimits();
      if (data && data.daily && data.monthly) {
        setLimits(data);
      }
    } catch (err) {
      console.error('Failed to load transaction limits:', err);
    } finally {
      setLoadingLimits(false);
    }
  }, []);

  useEffect(() => {
    fetchLimits();
  }, [fetchLimits]);

  // Live amount validation message calculation
  const numericAmount = Number(amount) || 0;
  let liveLimitWarning = '';
  if (numericAmount > 0) {
    if (numericAmount > limits.singleTransaction.limit) {
      liveLimitWarning = `Single transaction limit is ₹${limits.singleTransaction.limit.toLocaleString('en-IN')}.`;
    } else if (numericAmount > limits.daily.remaining) {
      liveLimitWarning = `Daily transaction limit exceeded. You can transfer up to ₹${limits.daily.remaining.toLocaleString('en-IN')} today.`;
    } else if (numericAmount > limits.monthly.remaining) {
      liveLimitWarning = `Monthly transaction limit exceeded. You can transfer up to ₹${limits.monthly.remaining.toLocaleString('en-IN')} this month.`;
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessData(null);

    if (!user?.hasMpinSet) {
      return setError('Please set up your 4-digit MPIN first before sending money.');
    }

    if (!receiverIdentifier.trim()) {
      return setError(`Please enter receiver's ${mode === 'phone' ? 'Phone Number' : 'UPI ID'}`);
    }

    const val = Number(amount);
    if (isNaN(val) || val <= 0) {
      return setError('Please enter a valid amount greater than zero');
    }

    if (val > (user?.balance || 0)) {
      return setError(`Insufficient wallet balance (Available: ₹${user?.balance?.toLocaleString('en-IN')})`);
    }

    // Client-side Limit Checks
    if (val > limits.singleTransaction.limit) {
      return setError(`Single transaction limit is ₹${limits.singleTransaction.limit.toLocaleString('en-IN')}`);
    }

    if (val > limits.daily.remaining) {
      return setError(`Daily transaction limit exceeded. You can transfer up to ₹${limits.daily.remaining.toLocaleString('en-IN')} today.`);
    }

    if (val > limits.monthly.remaining) {
      return setError(`Monthly transaction limit exceeded. You can transfer up to ₹${limits.monthly.remaining.toLocaleString('en-IN')} this month.`);
    }

    if (!mpin || mpin.length < 4) {
      return setError('Please enter your 4-digit MPIN');
    }

    try {
      setLoading(true);
      const res = await sendMoney({
        receiverIdentifier: receiverIdentifier.trim(),
        amount: val,
        mpin,
      });

      // Update global user balance
      if (res.newBalance !== undefined) {
        updateUser({ balance: res.newBalance });
      }

      // Update local limits if returned
      if (res.limits) {
        setLimits(res.limits);
      } else {
        fetchLimits();
      }

      setSuccessData(res);
      setMpin('');
    } catch (err) {
      console.error('Send money error:', err);
      const msg = err.response?.data?.message || 'Transfer failed. Please verify receiver details and MPIN.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <Send className="w-6 h-6 text-cyan-400" />
            <span>Send Money</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Transfer funds directly via Phone Number or UPI ID instantly.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-right">
          <p className="text-[10px] text-slate-400">Current Balance</p>
          <p className="text-xs font-bold text-white">₹{user?.balance?.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Transaction Limit Info Badges */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="bg-slate-950/60 p-2.5 sm:p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center space-x-1 text-[10px] text-slate-400 font-semibold uppercase">
            <Zap className="w-3 h-3 text-cyan-400" />
            <span>Single Limit</span>
          </div>
          <p className="text-xs sm:text-sm font-extrabold text-white font-mono mt-1">
            ₹{limits.singleTransaction.limit.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-slate-950/60 p-2.5 sm:p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center space-x-1 text-[10px] text-slate-400 font-semibold uppercase">
            <Clock className="w-3 h-3 text-emerald-400" />
            <span>Daily Left</span>
          </div>
          <p className="text-xs sm:text-sm font-extrabold text-emerald-400 font-mono mt-1">
            ₹{limits.daily.remaining.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-slate-950/60 p-2.5 sm:p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center space-x-1 text-[10px] text-slate-400 font-semibold uppercase">
            <Calendar className="w-3 h-3 text-purple-400" />
            <span>Monthly Left</span>
          </div>
          <p className="text-xs sm:text-sm font-extrabold text-purple-400 font-mono mt-1">
            ₹{limits.monthly.remaining.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {!user?.hasMpinSet && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3 text-amber-400">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs font-bold">Security MPIN Required</p>
              <p className="text-[11px] text-amber-200/80">You need a 4-digit MPIN to authorize transfers.</p>
            </div>
          </div>
          <Link
            to="/setup-mpin"
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-colors shadow-md shrink-0"
          >
            Setup MPIN
          </Link>
        </div>
      )}

      {/* Main Form Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
        <ErrorMessage message={error} onClose={() => setError('')} />

        {/* Live Limit Warning Banner */}
        {liveLimitWarning && (
          <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center space-x-2.5 text-amber-300 text-xs animate-fade-in">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
            <span className="font-semibold">{liveLimitWarning}</span>
          </div>
        )}

        {/* Transfer Mode Toggle */}
        <div className="flex bg-slate-900/90 p-1 rounded-xl border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('phone');
              setReceiverIdentifier('');
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
              mode === 'phone'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>Mobile Phone</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('upi');
              setReceiverIdentifier('');
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
              mode === 'upi'
                ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <AtSign className="w-4 h-4" />
            <span>UPI ID</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Receiver Input */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              {mode === 'phone' ? 'Receiver Phone Number' : 'Receiver UPI ID'}
            </label>
            <div className="relative">
              {mode === 'phone' ? (
                <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              ) : (
                <AtSign className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              )}
              <input
                type="text"
                value={receiverIdentifier}
                onChange={(e) => setReceiverIdentifier(e.target.value)}
                placeholder={mode === 'phone' ? 'e.g. 9876543211' : 'e.g. priya456@rupeego'}
                required
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono"
              />
            </div>
            <p className="text-[10px] text-slate-500">
              Enter registered user's {mode === 'phone' ? 'phone number (10 digits)' : 'UPI ID (e.g. rahul789@rupeego)'}
            </p>
          </div>

          {/* Amount */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300 flex justify-between">
              <span>Transfer Amount (₹)</span>
              <span className="text-[10px] text-slate-400 font-normal">Max ₹5,000 per transfer</span>
            </label>
            <div className="relative">
              <span className="text-slate-400 font-bold text-sm absolute left-4 top-2.5">₹</span>
              <input
                type="number"
                min="1"
                max={limits.singleTransaction.limit}
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-8 pr-4 py-2.5 text-base font-bold text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
            </div>
          </div>

          {/* Preset Quick Amount Badges */}
          <div className="flex items-center gap-2">
            {[100, 500, 1000, 2000, 5000].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setAmount(preset.toString())}
                className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-semibold text-cyan-400 transition-colors"
              >
                +₹{preset.toLocaleString('en-IN')}
              </button>
            ))}
          </div>

          {/* MPIN Input */}
          <div className="space-y-1 pt-2 border-t border-slate-800">
            <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>Security MPIN</span>
              <span className="text-[10px] text-slate-400 font-normal">Required for authorization</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="password"
                maxLength={6}
                value={mpin}
                onChange={(e) => setMpin(e.target.value)}
                placeholder="Enter 4-digit MPIN"
                required
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono tracking-widest text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || !!liveLimitWarning}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-cyan-900/40 flex items-center justify-center space-x-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 mt-4"
          >
            {loading ? (
              <LoadingSpinner text="Processing Money Transfer..." size="sm" />
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Confirm & Transfer ₹{amount || '0'}</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Success Receipt Modal */}
      {successData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="glass-card max-w-md w-full rounded-3xl p-6 border border-emerald-500/30 space-y-6 shadow-2xl relative text-center">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 className="w-10 h-10 animate-bounce" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-white">Transfer Successful!</h3>
              <p className="text-xs text-slate-400">{successData.message}</p>
            </div>

            <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 text-left space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Amount Sent:</span>
                <span className="font-extrabold text-emerald-400 text-sm">₹{successData.transaction?.amount?.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Receiver ID:</span>
                <span className="font-mono text-cyan-400">{receiverIdentifier}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Transaction ID:</span>
                <span className="font-mono text-slate-300 text-[10px]">{successData.transaction?._id}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Updated Wallet Balance:</span>
                <span className="font-bold text-white">₹{successData.newBalance?.toLocaleString('en-IN')}</span>
              </div>
              {limits && (
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">Daily Limit Remaining:</span>
                  <span className="font-bold text-emerald-400">₹{limits.daily?.remaining?.toLocaleString('en-IN')}</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSuccessData(null);
                  setAmount('');
                  setReceiverIdentifier('');
                }}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-bold transition-colors border border-slate-800"
              >
                Send Another
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-colors shadow-md"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SendMoney;

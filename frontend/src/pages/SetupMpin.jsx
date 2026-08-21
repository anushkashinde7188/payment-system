import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { setupMpin } from '../services/authService';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import LoadingSpinner from '../components/LoadingSpinner';

const SetupMpin = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [mpin, setMpin] = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!mpin || mpin.length < 4) {
      return setError('Please enter a valid 4-digit MPIN.');
    }

    if (!/^\d{4,6}$/.test(mpin)) {
      return setError('MPIN must consist of digits only (4 to 6 digits).');
    }

    if (mpin !== confirmMpin) {
      return setError('MPIN and Confirm MPIN do not match.');
    }

    try {
      setLoading(true);
      const res = await setupMpin({ mpin });
      
      // Update global user state
      updateUser({ hasMpinSet: true });

      setSuccess(res.message || 'MPIN configured successfully!');
      setMpin('');
      setConfirmMpin('');

      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      console.error('Setup MPIN error:', err);
      const msg = err.response?.data?.message || 'Failed to setup MPIN. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6 animate-fade-in py-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-glow">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">
          {user?.hasMpinSet ? 'Change Security MPIN' : 'Setup 4-Digit MPIN'}
        </h1>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Your MPIN is required to authorize money transfers and bill payments securely.
        </p>
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative">
        <ErrorMessage message={error} onClose={() => setError('')} />
        <SuccessMessage message={success} onClose={() => setSuccess('')} />

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Enter MPIN */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Enter New 4-Digit MPIN</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="password"
                maxLength={6}
                value={mpin}
                onChange={(e) => setMpin(e.target.value)}
                placeholder="4-digit PIN (e.g. 1234)"
                required
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm font-mono tracking-widest text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all text-center"
              />
            </div>
          </div>

          {/* Confirm MPIN */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Confirm 4-Digit MPIN</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="password"
                maxLength={6}
                value={confirmMpin}
                onChange={(e) => setConfirmMpin(e.target.value)}
                placeholder="Re-enter 4-digit PIN"
                required
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm font-mono tracking-widest text-white placeholder-slate-600 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all text-center"
              />
            </div>
          </div>

          <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <p className="font-semibold text-amber-400">Security Note:</p>
            <p>Do not share your MPIN with anyone. It will be encrypted and stored safely on the server.</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 rounded-xl font-bold text-xs shadow-lg shadow-amber-900/30 flex items-center justify-center space-x-2 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 mt-2"
          >
            {loading ? (
              <LoadingSpinner text="Saving MPIN..." size="sm" />
            ) : (
              <>
                <span>Save Security MPIN</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SetupMpin;

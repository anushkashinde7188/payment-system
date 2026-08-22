import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, Building2, CreditCard, Landmark, CheckCircle2, Wallet, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { addMoney } from '../services/walletService';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';

const AddMoney = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();

  const [amount, setAmount] = useState('');
  const [bankSource, setBankSource] = useState('HDFC Bank **** 4892');
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessData(null);

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return setError('Please enter a valid amount greater than zero');
    }

    try {
      setLoading(true);
      const res = await addMoney({ amount: numericAmount });

      if (res.balance !== undefined) {
        updateUser({ balance: res.balance });
      }

      setSuccessData(res);
      setAmount('');
    } catch (err) {
      console.error('Add money error:', err);
      const msg = err.response?.data?.message || 'Failed to add money. Please try again.';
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
            <PlusCircle className="w-6 h-6 text-purple-400" />
            <span>Add Money to Wallet</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Top-up your RupeeGo balance instantly from your linked bank account.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-right">
          <p className="text-[10px] text-slate-400">Current Balance</p>
          <p className="text-xs font-bold text-white">₹{user?.balance?.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
        <ErrorMessage message={error} onClose={() => setError('')} />

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Amount Input */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Enter Amount (₹)</label>
            <div className="relative">
              <span className="text-slate-400 font-bold text-lg absolute left-4 top-2.5">₹</span>
              <input
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-9 pr-4 py-3 text-lg font-bold text-white placeholder-slate-600 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
              />
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-400">Quick Select Amount:</p>
            <div className="grid grid-cols-4 gap-2">
              {[500, 1000, 2000, 5000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset.toString())}
                  className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                    amount === preset.toString()
                      ? 'bg-purple-600 text-white border-purple-500 shadow-glow'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-800'
                  }`}
                >
                  +₹{preset.toLocaleString('en-IN')}
                </button>
              ))}
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <label className="text-xs font-semibold text-slate-300">Select Source Account</label>

            <div className="space-y-2">
              {[
                { label: 'HDFC Bank Savings Account (**** 4892)', icon: Building2, active: true },
                { label: 'State Bank of India (**** 1092)', icon: Landmark, active: false },
                { label: 'ICICI Platinum Debit Card (**** 9021)', icon: CreditCard, active: false },
              ].map((method, idx) => {
                const Icon = method.icon;
                return (
                  <div
                    key={idx}
                    onClick={() => setBankSource(method.label)}
                    className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                      bankSource === method.label
                        ? 'bg-purple-950/40 border-purple-500 text-white'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4 text-purple-400" />
                      <span className="text-xs font-medium">{method.label}</span>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                        bankSource === method.label ? 'border-purple-400 bg-purple-500' : 'border-slate-700'
                      }`}
                    >
                      {bankSource === method.label && <div className="w-1.5 h-1.5 bg-white rounded-full"></div>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-purple-900/40 flex items-center justify-center space-x-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 mt-4"
          >
            {loading ? (
              <LoadingSpinner text="Adding Funds from Linked Bank..." size="sm" />
            ) : (
              <>
                <PlusCircle className="w-4 h-4" />
                <span>Proceed & Add ₹{amount || '0'} to Wallet</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Success Modal */}
      {successData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="glass-card max-w-md w-full rounded-3xl p-6 border border-emerald-500/30 space-y-6 shadow-2xl relative text-center">
            <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
              <CheckCircle2 className="w-10 h-10 animate-bounce" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-white">Funds Added Successfully!</h3>
              <p className="text-xs text-slate-400">{successData.message}</p>
            </div>

            <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 text-left space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Added Amount:</span>
                <span className="font-extrabold text-emerald-400 text-sm">₹{successData.transaction?.amount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Source:</span>
                <span className="font-medium text-slate-300">{bankSource}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Transaction ID:</span>
                <span className="font-mono text-slate-400 text-[10px]">{successData.transaction?._id}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">New Wallet Balance:</span>
                <span className="font-bold text-white">₹{successData.balance}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSuccessData(null)}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-bold transition-colors border border-slate-800"
              >
                Add More
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-colors shadow-md"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddMoney;

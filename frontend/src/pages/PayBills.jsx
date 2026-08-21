import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  Receipt,
  Smartphone,
  Zap,
  Tv,
  Droplets,
  Flame,
  Lock,
  ShieldAlert,
  CheckCircle2,
  Building,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { payBill } from '../services/walletService';
import ErrorMessage from '../components/ErrorMessage';
import LoadingSpinner from '../components/LoadingSpinner';

const PayBills = () => {
  const { user, updateUser } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const categories = [
    { id: 'mobile', name: 'Mobile Recharge', icon: Smartphone, defaultBiller: 'Jio Prepaid', fieldLabel: 'Mobile Phone Number', placeholder: '10-digit mobile number' },
    { id: 'electricity', name: 'Electricity Bill', icon: Zap, defaultBiller: 'Adani Electricity Mumbai', fieldLabel: 'Consumer Account Number', placeholder: 'e.g. 100982345' },
    { id: 'dth', name: 'DTH TV Recharge', icon: Tv, defaultBiller: 'Tata Play DTH', fieldLabel: 'Subscriber ID / Smartcard Number', placeholder: '10-digit Subscriber ID' },
    { id: 'water', name: 'Water Utility', icon: Droplets, defaultBiller: 'Municipal Water Board', fieldLabel: 'Consumer Connection No.', placeholder: 'e.g. WTR-88231' },
    { id: 'gas', name: 'Gas Cylinder', icon: Flame, defaultBiller: 'Indane Gas LPG', fieldLabel: 'LPG Customer ID', placeholder: '16-digit LPG ID' },
  ];

  const initialCat = searchParams.get('type') || 'electricity';
  const [selectedCat, setSelectedCat] = useState(categories.find(c => c.id === initialCat) || categories[1]);
  const [billerName, setBillerName] = useState(selectedCat.defaultBiller);
  const [consumerNumber, setConsumerNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [mpin, setMpin] = useState('');

  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const cat = categories.find(c => c.id === searchParams.get('type'));
    if (cat) {
      setSelectedCat(cat);
      setBillerName(cat.defaultBiller);
    }
  }, [searchParams]);

  const handleSelectCategory = (cat) => {
    setSelectedCat(cat);
    setBillerName(cat.defaultBiller);
    setConsumerNumber('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessData(null);

    if (!user?.hasMpinSet) {
      return setError('Please setup your 4-digit security MPIN first before paying bills.');
    }

    if (!consumerNumber.trim()) {
      return setError(`Please enter a valid ${selectedCat.fieldLabel}`);
    }

    const numericAmount = Number(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return setError('Please enter a valid bill amount greater than zero');
    }

    if (numericAmount > (user?.balance || 0)) {
      return setError(`Insufficient wallet balance (Available: ₹${user?.balance})`);
    }

    if (!mpin || mpin.length < 4) {
      return setError('Please enter your 4-digit MPIN');
    }

    try {
      setLoading(true);
      const fullBillerTitle = `${billerName} (${consumerNumber.trim()})`;
      const res = await payBill({
        billerName: fullBillerTitle,
        amount: numericAmount,
        mpin,
      });

      if (res.balance !== undefined) {
        updateUser({ balance: res.balance });
      }

      setSuccessData(res);
      setMpin('');
    } catch (err) {
      console.error('Bill payment error:', err);
      const msg = err.response?.data?.message || 'Bill payment failed. Please check details and MPIN.';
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
            <Receipt className="w-6 h-6 text-indigo-400" />
            <span>Recharge & Utility Bills</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Clear utility bills and mobile recharges with instant wallet settlement.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-right">
          <p className="text-[10px] text-slate-400">Current Balance</p>
          <p className="text-xs font-bold text-white">₹{user?.balance?.toLocaleString('en-IN')}</p>
        </div>
      </div>

      {!user?.hasMpinSet && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3 text-amber-400">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <div>
              <p className="text-xs font-bold">Security MPIN Required</p>
              <p className="text-[11px] text-amber-200/80">You need a 4-digit MPIN to authorize bill payments.</p>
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

      {/* Category Pills Bar */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const Icon = cat.icon;
          const isSelected = selectedCat.id === cat.id;

          return (
            <button
              key={cat.id}
              onClick={() => handleSelectCategory(cat)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                isSelected
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-500 shadow-glow'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Payment Form Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden">
        <ErrorMessage message={error} onClose={() => setError('')} />

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Biller Provider Name */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Biller Provider</label>
            <div className="relative">
              <Building className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                value={billerName}
                onChange={(e) => setBillerName(e.target.value)}
                placeholder="Provider Name"
                required
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          {/* Consumer / Account Number */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">{selectedCat.fieldLabel}</label>
            <input
              type="text"
              value={consumerNumber}
              onChange={(e) => setConsumerNumber(e.target.value)}
              placeholder={selectedCat.placeholder}
              required
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>

          {/* Amount */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Bill Amount (₹)</label>
            <div className="relative">
              <span className="text-slate-400 font-bold text-sm absolute left-4 top-2.5">₹</span>
              <input
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-8 pr-4 py-2.5 text-base font-bold text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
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
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono tracking-widest text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-purple-900/40 flex items-center justify-center space-x-2 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 mt-4"
          >
            {loading ? (
              <LoadingSpinner text="Clearing Utility Bill..." size="sm" />
            ) : (
              <>
                <Receipt className="w-4 h-4" />
                <span>Pay ₹{amount || '0'} Bill</span>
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
              <h3 className="text-xl font-extrabold text-white">Bill Paid Successfully!</h3>
              <p className="text-xs text-slate-400">{successData.message}</p>
            </div>

            <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 text-left space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Amount Paid:</span>
                <span className="font-extrabold text-emerald-400 text-sm">₹{successData.transaction?.amount}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Biller Name:</span>
                <span className="font-medium text-slate-200">{successData.transaction?.billerName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-900">
                <span className="text-slate-400">Transaction Ref:</span>
                <span className="font-mono text-slate-400 text-[10px]">{successData.transaction?._id}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Remaining Balance:</span>
                <span className="font-bold text-white">₹{successData.balance}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSuccessData(null);
                  setAmount('');
                  setConsumerNumber('');
                }}
                className="flex-1 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 rounded-xl text-xs font-bold transition-colors border border-slate-800"
              >
                Pay Another Bill
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-colors shadow-md"
              >
                Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayBills;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  PlusCircle,
  Receipt,
  History,
  Smartphone,
  Zap as ElectricityIcon,
  Tv,
  Droplets,
  ShieldAlert,
  ArrowDownLeft,
  RefreshCw,
  ChevronRight,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import WalletCard from '../components/WalletCard';
import TransactionLimitsCard from '../components/TransactionLimitsCard';
import { getTransactionHistory } from '../services/transactionService';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const [recentTxns, setRecentTxns] = useState([]);
  const [loadingTxns, setLoadingTxns] = useState(true);

  useEffect(() => {
    const fetchRecent = async () => {
      try {
        setLoadingTxns(true);
        const data = await getTransactionHistory();
        // Show latest 5 transactions
        setRecentTxns(data.slice(0, 5));
      } catch (err) {
        console.error('Failed to fetch recent transactions:', err);
      } finally {
        setLoadingTxns(false);
      }
    };

    fetchRecent();
  }, []);

  const getTxnMeta = (txn) => {
    const isSender = txn.sender?._id === user?._id || txn.sender === user?._id;

    if (txn.type === 'ADD_MONEY') {
      return {
        label: 'Added to Wallet',
        sub: 'Bank Top-Up',
        amountText: `+₹${txn.amount.toLocaleString('en-IN')}`,
        amountClass: 'text-emerald-400 font-bold',
        icon: PlusCircle,
        iconBg: 'bg-emerald-500/10 text-emerald-400',
      };
    }

    if (txn.type === 'BILL_PAY') {
      return {
        label: txn.billerName || 'Utility Bill Payment',
        sub: 'Bill Paid',
        amountText: `-₹${txn.amount.toLocaleString('en-IN')}`,
        amountClass: 'text-slate-200 font-bold',
        icon: Receipt,
        iconBg: 'bg-purple-500/10 text-purple-400',
      };
    }

    if (isSender) {
      return {
        label: `Paid to ${txn.receiver?.name || txn.receiver?.phone || 'User'}`,
        sub: txn.receiver?.upiId ? `UPI: ${txn.receiver.upiId}` : 'Money Transfer',
        amountText: `-₹${txn.amount.toLocaleString('en-IN')}`,
        amountClass: 'text-slate-200 font-bold',
        icon: ArrowUpRight,
        iconBg: 'bg-red-500/10 text-red-400',
      };
    } else {
      return {
        label: `Received from ${txn.sender?.name || txn.sender?.phone || 'User'}`,
        sub: txn.sender?.upiId ? `UPI: ${txn.sender.upiId}` : 'Money Received',
        amountText: `+₹${txn.amount.toLocaleString('en-IN')}`,
        amountClass: 'text-emerald-400 font-bold',
        icon: ArrowDownLeft,
        iconBg: 'bg-emerald-500/10 text-emerald-400',
      };
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Hello, <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-cyan-400">{user?.name}</span> 👋
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your digital wallet, send money, and pay utility bills instantly.
          </p>
        </div>

        {!user?.hasMpinSet && (
          <Link
            to="/setup-mpin"
            className="flex items-center space-x-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-4 py-2 rounded-xl text-xs font-bold hover:bg-amber-500/20 transition-all shadow-md"
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Create Security MPIN</span>
          </Link>
        )}
      </div>

      {/* Main Wallet Card */}
      <WalletCard />

      {/* Daily & Monthly Transaction Limits Control Card */}
      <TransactionLimitsCard />

      {/* Quick Action Tiles */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link
            to="/send-money"
            className="glass-card p-4 rounded-2xl border border-slate-800 hover:border-cyan-500/40 flex flex-col items-center justify-center text-center space-y-2 group transition-all hover:scale-[1.03]"
          >
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center group-hover:bg-cyan-500 group-hover:text-slate-950 transition-colors shadow-glow-cyan">
              <ArrowUpRight className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-white">Send Money</span>
            <span className="text-[10px] text-slate-400">UPI / Phone</span>
          </Link>

          <Link
            to="/add-money"
            className="glass-card p-4 rounded-2xl border border-slate-800 hover:border-purple-500/40 flex flex-col items-center justify-center text-center space-y-2 group transition-all hover:scale-[1.03]"
          >
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:bg-purple-500 group-hover:text-white transition-colors shadow-glow">
              <PlusCircle className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-white">Add Money</span>
            <span className="text-[10px] text-slate-400">Top-up Wallet</span>
          </Link>

          <Link
            to="/pay-bills"
            className="glass-card p-4 rounded-2xl border border-slate-800 hover:border-indigo-500/40 flex flex-col items-center justify-center text-center space-y-2 group transition-all hover:scale-[1.03]"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-colors">
              <Receipt className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-white">Pay Bills</span>
            <span className="text-[10px] text-slate-400">Utilities</span>
          </Link>

          <Link
            to="/transactions"
            className="glass-card p-4 rounded-2xl border border-slate-800 hover:border-emerald-500/40 flex flex-col items-center justify-center text-center space-y-2 group transition-all hover:scale-[1.03]"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-slate-950 transition-colors">
              <History className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-white">History</span>
            <span className="text-[10px] text-slate-400">Passbook</span>
          </Link>
        </div>
      </section>

      {/* Recharge & Utility Services Grid */}
      <section className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white">Recharge & Bill Payments</h3>
            <p className="text-[11px] text-slate-400">Instant bill clearance powered by RupeeGo wallet</p>
          </div>
          <Link to="/pay-bills" className="text-xs font-bold text-cyan-400 hover:underline flex items-center">
            <span>View All</span>
            <ChevronRight className="w-4 h-4 ml-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          <Link
            to="/pay-bills?type=mobile"
            className="p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 flex items-center space-x-3 transition-colors"
          >
            <div className="p-2.5 bg-blue-500/10 text-blue-400 rounded-lg">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Mobile</p>
              <p className="text-[10px] text-slate-400">Recharge</p>
            </div>
          </Link>

          <Link
            to="/pay-bills?type=electricity"
            className="p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 flex items-center space-x-3 transition-colors"
          >
            <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-lg">
              <ElectricityIcon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Electricity</p>
              <p className="text-[10px] text-slate-400">Bill Payment</p>
            </div>
          </Link>

          <Link
            to="/pay-bills?type=dth"
            className="p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 flex items-center space-x-3 transition-colors"
          >
            <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-lg">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">DTH</p>
              <p className="text-[10px] text-slate-400">TV Top-up</p>
            </div>
          </Link>

          <Link
            to="/pay-bills?type=water"
            className="p-3.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 flex items-center space-x-3 transition-colors"
          >
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-lg">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-white">Water</p>
              <p className="text-[10px] text-slate-400">Utility Bill</p>
            </div>
          </Link>
        </div>
      </section>

      {/* Recent Transactions */}
      <section className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Recent Transactions</h3>
          <Link
            to="/transactions"
            className="text-xs font-bold text-purple-400 hover:text-purple-300 flex items-center space-x-1"
          >
            <span>See Passbook</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingTxns ? (
          <LoadingSpinner text="Fetching recent transactions..." size="sm" />
        ) : recentTxns.length === 0 ? (
          <div className="text-center py-8 space-y-2">
            <RefreshCw className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-xs font-semibold text-slate-400">No transactions recorded yet</p>
            <p className="text-[11px] text-slate-500">Send money or add funds to get started.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {recentTxns.map((txn) => {
              const meta = getTxnMeta(txn);
              const Icon = meta.icon;

              return (
                <div
                  key={txn._id}
                  className="py-3.5 flex items-center justify-between first:pt-0 last:pb-0 hover:bg-slate-900/40 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2.5 rounded-xl ${meta.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{meta.label}</p>
                      <p className="text-[10px] text-slate-400">{meta.sub}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={`text-xs ${meta.amountClass}`}>{meta.amountText}</p>
                    <p className="text-[10px] text-slate-500">
                      {new Date(txn.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;

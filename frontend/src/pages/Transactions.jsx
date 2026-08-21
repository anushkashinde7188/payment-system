import React, { useState, useEffect, useMemo } from 'react';
import {
  History,
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownLeft,
  PlusCircle,
  Receipt,
  RefreshCw,
  CheckCircle2,
  X,
  Calendar,
  User,
  Hash,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getTransactionHistory } from '../services/transactionService';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [selectedTxn, setSelectedTxn] = useState(null);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getTransactionHistory();
      setTransactions(data || []);
    } catch (err) {
      console.error('Failed to load transaction history:', err);
      setError(err.response?.data?.message || 'Failed to fetch transaction history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const getTxnDetails = (txn) => {
    const isSender = txn.sender?._id === user?._id || txn.sender === user?._id;

    if (txn.type === 'ADD_MONEY') {
      return {
        category: 'Added Money',
        party: 'Bank Account Top-up',
        direction: 'in',
        badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        icon: PlusCircle,
        amountPrefix: '+',
        amountColor: 'text-emerald-400',
      };
    }

    if (txn.type === 'BILL_PAY') {
      return {
        category: 'Bill Payment',
        party: txn.billerName || 'Utility Bill',
        direction: 'out',
        badgeColor: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
        icon: Receipt,
        amountPrefix: '-',
        amountColor: 'text-slate-200',
      };
    }

    if (isSender) {
      return {
        category: 'Sent Money',
        party: txn.receiver?.name || txn.receiver?.phone || txn.receiver?.upiId || 'User',
        upi: txn.receiver?.upiId,
        direction: 'out',
        badgeColor: 'bg-red-500/10 text-red-400 border-red-500/30',
        icon: ArrowUpRight,
        amountPrefix: '-',
        amountColor: 'text-slate-200',
      };
    } else {
      return {
        category: 'Received Money',
        party: txn.sender?.name || txn.sender?.phone || txn.sender?.upiId || 'User',
        upi: txn.sender?.upiId,
        direction: 'in',
        badgeColor: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
        icon: ArrowDownLeft,
        amountPrefix: '+',
        amountColor: 'text-emerald-400',
      };
    }
  };

  const filteredTransactions = useMemo(() => {
    return transactions.filter((txn) => {
      const details = getTxnDetails(txn);
      const isSender = txn.sender?._id === user?._id || txn.sender === user?._id;

      // Filter Tab Matching
      let matchesFilter = true;
      if (filterType === 'SENT') {
        matchesFilter = txn.type === 'TRANSFER' && isSender;
      } else if (filterType === 'RECEIVED') {
        matchesFilter = txn.type === 'TRANSFER' && !isSender;
      } else if (filterType === 'ADD_MONEY') {
        matchesFilter = txn.type === 'ADD_MONEY';
      } else if (filterType === 'BILL_PAY') {
        matchesFilter = txn.type === 'BILL_PAY';
      }

      if (!matchesFilter) return false;

      // Search matching
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const party = (details.party || '').toLowerCase();
      const type = (txn.type || '').toLowerCase();
      const id = (txn._id || '').toLowerCase();
      const amount = txn.amount.toString();

      return party.includes(q) || type.includes(q) || id.includes(q) || amount.includes(q);
    });
  }, [transactions, filterType, searchQuery, user]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <History className="w-6 h-6 text-emerald-400" />
            <span>Transaction Passbook</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Complete record of your sent, received, added, and bill payment transactions.
          </p>
        </div>

        <button
          onClick={fetchTransactions}
          className="flex items-center space-x-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 rounded-xl text-xs font-semibold transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      <ErrorMessage message={error} onClose={() => setError('')} />

      {/* Filter Tabs & Search Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search party, amount, ID..."
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-slate-500 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { label: 'All', value: 'ALL' },
              { label: 'Sent', value: 'SENT' },
              { label: 'Received', value: 'RECEIVED' },
              { label: 'Added', value: 'ADD_MONEY' },
              { label: 'Bills', value: 'BILL_PAY' },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilterType(tab.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  filterType === tab.value
                    ? 'bg-purple-600 text-white border-purple-500 shadow-glow'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transactions List / Table */}
      {loading ? (
        <LoadingSpinner text="Loading transaction records..." />
      ) : filteredTransactions.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-3">
          <History className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-bold text-slate-300">No Transactions Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No transaction matches your search filter query.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block glass-panel rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-6">Type & Party</th>
                  <th className="py-3.5 px-6">Date & Time</th>
                  <th className="py-3.5 px-6">Status</th>
                  <th className="py-3.5 px-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-xs">
                {filteredTransactions.map((txn) => {
                  const details = getTxnDetails(txn);
                  const Icon = details.icon;

                  return (
                    <tr
                      key={txn._id}
                      onClick={() => setSelectedTxn(txn)}
                      className="hover:bg-slate-900/50 cursor-pointer transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2.5 rounded-xl border ${details.badgeColor}`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-white">{details.party}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{details.category}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-6 text-slate-300">
                        {new Date(txn.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>

                      <td className="py-4 px-6">
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>{txn.status || 'SUCCESS'}</span>
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <span className={`font-bold text-sm ${details.amountColor}`}>
                          {details.amountPrefix}₹{txn.amount.toLocaleString('en-IN')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards View */}
          <div className="md:hidden space-y-3">
            {filteredTransactions.map((txn) => {
              const details = getTxnDetails(txn);
              const Icon = details.icon;

              return (
                <div
                  key={txn._id}
                  onClick={() => setSelectedTxn(txn)}
                  className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2.5 rounded-xl border ${details.badgeColor}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{details.party}</p>
                      <p className="text-[10px] text-slate-400">
                        {new Date(txn.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={`text-xs font-bold ${details.amountColor}`}>
                      {details.amountPrefix}₹{txn.amount.toLocaleString('en-IN')}
                    </p>
                    <span className="text-[9px] font-bold text-emerald-400">SUCCESS</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Transaction Detail Breakdown Modal */}
      {selectedTxn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="glass-card max-w-md w-full rounded-3xl p-6 border border-slate-800 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedTxn(null)}
              className="absolute right-5 top-5 p-1 text-slate-400 hover:text-white bg-slate-900 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            {(() => {
              const details = getTxnDetails(selectedTxn);
              const Icon = details.icon;

              return (
                <>
                  <div className="text-center space-y-2 pt-2">
                    <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center mx-auto ${details.badgeColor}`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <h3 className="text-xl font-extrabold text-white">{details.category}</h3>
                    <p className={`text-2xl font-black ${details.amountColor}`}>
                      {details.amountPrefix}₹{selectedTxn.amount.toLocaleString('en-IN')}
                    </p>
                    <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Completed Successfully</span>
                    </span>
                  </div>

                  <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 space-y-2.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-400 flex items-center space-x-1">
                        <User className="w-3.5 h-3.5" />
                        <span>Party / Biller:</span>
                      </span>
                      <span className="font-bold text-white">{details.party}</span>
                    </div>

                    {details.upi && (
                      <div className="flex justify-between py-1 border-b border-slate-900">
                        <span className="text-slate-400">UPI ID:</span>
                        <span className="font-mono text-cyan-400">{details.upi}</span>
                      </div>
                    )}

                    <div className="flex justify-between py-1 border-b border-slate-900">
                      <span className="text-slate-400 flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Date & Time:</span>
                      </span>
                      <span className="text-slate-300">
                        {new Date(selectedTxn.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="flex justify-between py-1">
                      <span className="text-slate-400 flex items-center space-x-1">
                        <Hash className="w-3.5 h-3.5" />
                        <span>Transaction Ref ID:</span>
                      </span>
                      <span className="font-mono text-slate-400 text-[10px]">{selectedTxn._id}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedTxn(null)}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
                  >
                    Close Receipt
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;

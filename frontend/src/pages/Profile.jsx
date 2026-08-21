import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  QrCode,
  ShieldCheck,
  ShieldAlert,
  Wallet,
  LogOut,
  Copy,
  Check,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const handleCopyUpi = () => {
    if (user?.upiId) {
      navigator.clipboard.writeText(user.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
          <User className="w-6 h-6 text-purple-400" />
          <span>My Profile & Account</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage your personal details, UPI identity, and security configuration.
        </p>
      </div>

      {/* Profile Summary Card */}
      <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-2xl relative overflow-hidden space-y-6">
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-purple-600 to-cyan-400 p-1 shadow-glow shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-xl flex items-center justify-center text-2xl font-black text-white">
              {getInitials(user?.name)}
            </div>
          </div>

          <div className="text-center sm:text-left space-y-1 flex-1">
            <h2 className="text-xl font-extrabold text-white">{user?.name}</h2>
            <p className="text-xs text-slate-400">{user?.email}</p>
            <div className="pt-1 flex items-center justify-center sm:justify-start space-x-2">
              <span className="px-3 py-1 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 font-mono text-xs font-bold rounded-full">
                {user?.upiId}
              </span>
              <button
                onClick={handleCopyUpi}
                className="p-1 text-slate-400 hover:text-cyan-400 transition-colors"
                title="Copy UPI ID"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Account Attributes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-800">
          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center space-x-3">
            <div className="p-2.5 bg-purple-500/10 text-purple-400 rounded-xl">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Mobile Phone</p>
              <p className="text-xs font-bold text-white">{user?.phone || 'N/A'}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Wallet Balance</p>
              <p className="text-xs font-extrabold text-emerald-400">
                ₹{user?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center space-x-3">
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Registered Email</p>
              <p className="text-xs font-bold text-white truncate max-w-[180px]">{user?.email}</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 flex items-center space-x-3">
            <div
              className={`p-2.5 rounded-xl ${
                user?.hasMpinSet ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
              }`}
            >
              {user?.hasMpinSet ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase font-semibold">Security MPIN</p>
              <p className="text-xs font-bold text-white">
                {user?.hasMpinSet ? '4-Digit MPIN Set' : 'MPIN Not Set'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code & Payment Card Section */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PayFlow QR Code</span>
          </div>
          <h3 className="text-lg font-bold text-white">Accept Money Anytime</h3>
          <p className="text-xs text-slate-400 max-w-sm">
            Show your QR code to receive payments from any PhonePe or PayFlow user directly into your wallet balance.
          </p>
        </div>

        <div className="p-4 bg-white rounded-2xl shadow-xl flex flex-col items-center space-y-2 shrink-0">
          <QrCode className="w-32 h-32 text-slate-950" />
          <span className="text-[10px] font-mono font-bold text-slate-800">{user?.upiId}</span>
        </div>
      </div>

      {/* Security Actions */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white">Security & Actions</h3>

        <div className="space-y-3">
          <Link
            to="/setup-mpin"
            className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 transition-colors group"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-white">
                  {user?.hasMpinSet ? 'Change 4-Digit MPIN' : 'Setup 4-Digit MPIN'}
                </p>
                <p className="text-[10px] text-slate-400">
                  {user?.hasMpinSet
                    ? 'Update your transaction authorization PIN'
                    : 'Create a security PIN required for sending money and paying bills'}
                </p>
              </div>
            </div>
            <span className="px-3 py-1 bg-amber-500/10 text-amber-400 text-xs font-bold rounded-xl border border-amber-500/30">
              Configure
            </span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 p-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out of Account</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;

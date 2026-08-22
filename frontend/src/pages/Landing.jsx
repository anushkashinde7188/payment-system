import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, ArrowRight, Wallet, RefreshCw, Send, CheckCircle2, Lock, Smartphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Landing = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-purple-500 selection:text-white">
      {/* Landing Navigation Header */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-cyan-400 p-0.5 shadow-glow">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-cyan-400 fill-cyan-400/20" />
            </div>
          </div>
          <span className="text-2xl font-black tracking-tight text-white">
            Rupee<span className="text-cyan-400">Go</span>
          </span>
        </div>

        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-purple-900/40 transition-all hover:scale-105"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-lg shadow-purple-900/40 transition-all hover:scale-105"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-8 py-12 flex flex-col lg:flex-row items-center justify-between gap-12">
        <div className="lg:w-1/2 space-y-8 text-center lg:text-left">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>Next-Gen RupeeGo Digital Payments</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Fast, Secure & Seamless <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-cyan-400 to-indigo-400">
              Digital Money Transfers
            </span>
          </h1>

          <p className="text-slate-400 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
            Experience real-time wallet transactions, instant UPI money transfers, and hassle-free utility bill payments with zero friction and enterprise-grade security.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:opacity-95 text-white font-bold text-sm shadow-purple-900/50 shadow-xl flex items-center justify-center space-x-2 transition-all hover:scale-105"
            >
              <span>{isAuthenticated ? "Open Dashboard" : "Create Free Account"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold text-sm flex items-center justify-center space-x-2 transition-all"
            >
              <span>Existing User Sign In</span>
            </Link>
          </div>

          <div className="pt-4 flex items-center justify-center lg:justify-start space-x-6 text-xs text-slate-400">
            <div className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Instant Wallet Top-up</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>4-Digit MPIN Protected</span>
            </div>
          </div>
        </div>

        {/* Hero Interactive Mock Card */}
        <div className="lg:w-1/2 w-full max-w-md relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-cyan-400 rounded-3xl blur-2xl opacity-40 animate-pulse"></div>
          <div className="relative glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total Balance</p>
                  <p className="text-2xl font-bold text-white">₹25,480.00</p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold rounded-full uppercase">
                Active
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/60 flex items-center space-x-3">
                <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-lg">
                  <Send className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">UPI Send</p>
                  <p className="text-xs font-semibold text-white">Instant</p>
                </div>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/60 flex items-center space-x-3">
                <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Add Money</p>
                  <p className="text-xs font-semibold text-white">Linked Bank</p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Recent Activity</p>
              <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs">
                    +
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Money Added</p>
                    <p className="text-[10px] text-slate-400">Bank Transfer</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-400">+₹5,000.00</span>
              </div>
              <div className="bg-slate-950/80 rounded-xl p-3 border border-slate-800 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center font-bold text-xs">
                    ⚡
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white">Electricity Bill</p>
                    <p className="text-[10px] text-slate-400">Utility Payment</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-200">-₹1,250.00</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Feature Highlights Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-16 border-t border-slate-900">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <div className="p-3 bg-purple-600/10 text-purple-400 rounded-xl w-max border border-purple-500/20">
              <Smartphone className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">UPI & Phone Transfers</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Send money directly to any RupeeGo user using their phone number or custom UPI ID in real-time.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <div className="p-3 bg-cyan-600/10 text-cyan-400 rounded-xl w-max border border-cyan-500/20">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Utility Bill Payments</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Pay electricity, mobile recharges, water, DTH, and gas bills with instant digital receipt generation.
            </p>
          </div>

          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
            <div className="p-3 bg-emerald-600/10 text-emerald-400 rounded-xl w-max border border-emerald-500/20">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">MPIN Encryption</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every money transfer and bill payment requires your personalized 4-digit hashed MPIN verification.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        <p>© 2026 RupeeGo Digital Wallet. Powered by Express, Mongoose & React.</p>
      </footer>
    </div>
  );
};

export default Landing;

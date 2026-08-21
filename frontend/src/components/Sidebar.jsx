import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ArrowUpRight, PlusCircle, Receipt, History, User, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Send Money', path: '/send-money', icon: ArrowUpRight },
    { name: 'Add Money', path: '/add-money', icon: PlusCircle },
    { name: 'Pay Bills', path: '/pay-bills', icon: Receipt },
    { name: 'Transactions', path: '/transactions', icon: History },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 glass-panel border-r border-slate-800/80 p-4 space-y-6 min-h-[calc(100vh-65px)] sticky top-[65px]">
      <div className="space-y-1">
        <p className="px-3 text-[11px] font-bold text-slate-500 tracking-wider uppercase mb-2">
          Navigation
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`
              }
            >
              <Icon className="w-4 h-4 transition-transform group-hover:scale-110" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {!user?.hasMpinSet && (
        <div className="mt-auto p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
          <div className="flex items-center space-x-2 text-amber-400">
            <Lock className="w-4 h-4 shrink-0" />
            <span className="text-xs font-bold">Action Required</span>
          </div>
          <p className="text-[11px] text-amber-200/80 leading-relaxed">
            Set up a 4-digit MPIN to authorize transfers and bill payments safely.
          </p>
          <NavLink
            to="/setup-mpin"
            className="block text-center w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold transition-colors shadow-md"
          >
            Create MPIN Now
          </NavLink>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;

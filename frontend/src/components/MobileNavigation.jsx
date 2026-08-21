import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ArrowUpRight, PlusCircle, Receipt, History, User } from 'lucide-react';

const MobileNavigation = () => {
  const items = [
    { name: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Send', path: '/send-money', icon: ArrowUpRight },
    { name: 'Add', path: '/add-money', icon: PlusCircle },
    { name: 'Bills', path: '/pay-bills', icon: Receipt },
    { name: 'History', path: '/transactions', icon: History },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/90 backdrop-blur-xl border-t border-slate-800/80 px-2 py-1.5 shadow-2xl">
      <nav className="flex items-center justify-around">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center px-2 py-1 rounded-xl transition-all ${
                  isActive
                    ? 'text-cyan-400 font-bold scale-105'
                    : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
};

export default MobileNavigation;

import React from 'react';
import { 
  LayoutDashboard, 
  TrendingUp, 
  TrendingDown, 
  ReceiptText, 
  PiggyBank, 
  PieChart, 
  FileCode2, 
  UserCog,
  Database,
  ArrowRightLeft,
  Sparkles
} from 'lucide-react';
import { User as UserType } from '../types';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  user: UserType | null;
  netBalance: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  user,
  netBalance,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'income', label: 'Income Management', icon: TrendingUp, badge: 'Credit' },
    { id: 'expenses', label: 'Expense Management', icon: TrendingDown, badge: 'Debit' },
    { id: 'transactions', label: 'Transactions Ledger', icon: ReceiptText },
    { id: 'budget', label: 'Budgeting & Alerts', icon: PiggyBank },
    { id: 'analytics', label: 'Analytics & Reports', icon: PieChart },
    { id: 'specs', label: 'Architecture & Docs', icon: FileCode2, highlight: true },
    { id: 'profile', label: 'Profile & Settings', icon: UserCog },
  ];

  return (
    <aside className="no-print w-64 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between min-h-[calc(100vh-4rem)] p-4">
      <div className="space-y-6">
        
        {/* Quick Balance Overview Card */}
        <div className="p-3.5 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Current Balance</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono">
              Live
            </span>
          </div>
          <div className="mt-1 text-xl font-bold tracking-tight text-white font-mono">
            {user?.currency || '₹'}{Math.round(netBalance).toLocaleString()}
          </div>
          <div className="mt-2 pt-2 border-t border-slate-700/60 flex items-center justify-between text-[11px] text-slate-300">
            <span className="flex items-center gap-1">
              <ArrowRightLeft className="w-3 h-3 text-emerald-400" /> Auto-synced
            </span>
            <span className="text-slate-400 text-[10px]">Net Cashflow</span>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="space-y-1">
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Main Modules
          </p>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <button
                key={item.id}
                id={`sidebar-nav-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : item.highlight
                    ? 'text-emerald-700 bg-emerald-50/60 hover:bg-emerald-100/80 border border-emerald-200/60'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-white' : item.highlight ? 'text-emerald-600' : 'text-slate-500 group-hover:text-slate-700'
                  }`} />
                  <span>{item.label}</span>
                </div>

                {item.highlight && !isActive && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold flex items-center gap-0.5">
                    <Sparkles className="w-2.5 h-2.5" /> Spec
                  </span>
                )}
                {item.badge && !isActive && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                    item.badge === 'Credit' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info / Academic Citation */}
      <div className="pt-4 border-t border-slate-200 space-y-2 text-[11px] text-slate-500">
        <div className="flex items-center gap-2 text-slate-700 font-medium">
          <Database className="w-3.5 h-3.5 text-emerald-600" />
          <span>MySQL 8.0 • Java Servlet</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-normal">
          Moneycontrol Final-Year Project Suite. Fully compliant with project synopsis.
        </p>
      </div>
    </aside>
  );
};

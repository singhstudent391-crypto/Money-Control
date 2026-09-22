import React, { useState } from 'react';
import { 
  Bell, 
  PlusCircle, 
  MinusCircle, 
  User, 
  LogOut, 
  CheckCheck, 
  AlertTriangle, 
  Info, 
  XCircle, 
  Menu, 
  X,
  ShieldCheck,
  ChevronDown
} from 'lucide-react';
import { User as UserType, FinancialAlert } from '../types';

interface NavbarProps {
  user: UserType | null;
  alerts: FinancialAlert[];
  onOpenAddIncome: () => void;
  onOpenAddExpense: () => void;
  onLogout: () => void;
  onMarkAllAlertsRead: () => void;
  onNavigate: (view: string) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  alerts,
  onOpenAddIncome,
  onOpenAddExpense,
  onLogout,
  onMarkAllAlertsRead,
  onNavigate,
  mobileMenuOpen,
  setMobileMenuOpen,
}) => {
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadAlerts = alerts.filter(a => !a.isRead);

  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Left: Mobile hamburger & Brand */}
          <div className="flex items-center gap-3">
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <div 
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-2.5 cursor-pointer select-none"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-sm font-bold text-lg">
                M
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-bold tracking-tight text-slate-900">Moneycontrol</span>
                  <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Pro
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 leading-none hidden sm:block">Personal Expense & Finance Tracker</p>
              </div>
            </div>
          </div>

          {/* Right: Quick Actions, Alerts, and User Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Quick Action: Add Income */}
            <button
              id="quick-add-income-btn"
              onClick={onOpenAddIncome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors shadow-2xs"
            >
              <PlusCircle className="w-4 h-4 text-emerald-600" />
              <span className="hidden sm:inline">Income</span>
            </button>

            {/* Quick Action: Add Expense */}
            <button
              id="quick-add-expense-btn"
              onClick={onOpenAddExpense}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium rounded-lg text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors shadow-2xs"
            >
              <MinusCircle className="w-4 h-4 text-rose-600" />
              <span className="hidden sm:inline">Expense</span>
            </button>

            {/* Alerts Dropdown */}
            <div className="relative">
              <button
                id="navbar-alerts-toggle-btn"
                onClick={() => {
                  setAlertsOpen(!alertsOpen);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                title="View budget alerts and notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadAlerts.length > 0 && (
                  <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white ring-2 ring-white">
                    {unreadAlerts.length}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Budget Alerts & Notices</h3>
                      <p className="text-xs text-slate-500">{alerts.length} total notifications</p>
                    </div>
                    {unreadAlerts.length > 0 && (
                      <button
                        onClick={() => {
                          onMarkAllAlertsRead();
                        }}
                        className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Mark read
                      </button>
                    )}
                  </div>

                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {alerts.length === 0 ? (
                      <div className="py-8 text-center text-slate-400 text-xs">
                        No financial alerts at this moment. Spending within limits!
                      </div>
                    ) : (
                      alerts.map(a => (
                        <div 
                          key={a.id} 
                          className={`p-3 text-xs transition-colors ${!a.isRead ? 'bg-amber-50/60' : 'hover:bg-slate-50'}`}
                        >
                          <div className="flex items-start gap-2.5">
                            {a.severity === 'danger' && <XCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />}
                            {a.severity === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />}
                            {a.severity === 'info' && <Info className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />}
                            <div className="flex-1">
                              <p className="font-semibold text-slate-800">{a.title}</p>
                              <p className="text-slate-600 mt-0.5 leading-relaxed">{a.message}</p>
                              <span className="text-[10px] text-slate-400 mt-1 block">
                                {new Date(a.createdAt).toLocaleDateString()} at {new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="px-3 pt-2 border-t border-slate-100 text-center">
                    <button
                      onClick={() => {
                        setAlertsOpen(false);
                        onNavigate('budget');
                      }}
                      className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                    >
                      Manage Budgets & Thresholds →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                id="navbar-profile-toggle-btn"
                onClick={() => {
                  setProfileOpen(!profileOpen);
                  setAlertsOpen(false);
                }}
                className="flex items-center gap-2 p-1.5 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs">
                  {user ? user.fullName.charAt(0).toUpperCase() : 'U'}
                </div>
                <span className="hidden md:block text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                  {user?.fullName || 'User'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-sm font-bold text-slate-900 truncate">{user?.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 font-medium">
                      <ShieldCheck className="w-3 h-3" /> Authenticated User
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      onNavigate('profile');
                    }}
                    className="w-full px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-slate-400" /> Account Settings
                  </button>

                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      onNavigate('specs');
                    }}
                    className="w-full px-4 py-2 text-left text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-500" /> Java / MySQL Specs
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    id="navbar-logout-btn"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" /> Secure Logout
                  </button>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </header>
  );
};

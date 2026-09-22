import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  PiggyBank, 
  AlertTriangle, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  PlusCircle, 
  MinusCircle, 
  ReceiptText,
  ChevronRight,
  ShieldAlert,
  Percent
} from 'lucide-react';
import { User, Transaction, FinancialSummary, BudgetStatus, FinancialAlert } from '../types';
import { DEFAULT_EXPENSE_CATEGORIES } from '../data/categories';

interface DashboardViewProps {
  user: User | null;
  summary: FinancialSummary;
  recentTransactions: Transaction[];
  budgetStatuses: BudgetStatus[];
  alerts: FinancialAlert[];
  onOpenAddIncome: () => void;
  onOpenAddExpense: () => void;
  onNavigate: (view: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  summary,
  recentTransactions,
  budgetStatuses,
  alerts,
  onOpenAddIncome,
  onOpenAddExpense,
  onNavigate,
}) => {
  const currency = user?.currency || '₹';
  const currentMonthName = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

  // Calculate category spending for the current month
  const categorySpendingMap: { [catId: string]: number } = {};
  recentTransactions
    .filter(t => t.type === 'EXPENSE')
    .forEach(t => {
      categorySpendingMap[t.categoryId] = (categorySpendingMap[t.categoryId] || 0) + t.amount;
    });

  const activeAlerts = alerts.filter(a => !a.isRead || a.severity === 'danger').slice(0, 3);

  // Overall budget status
  const overallBudget = budgetStatuses.find(b => b.budget.categoryId === 'OVERALL');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Top Banner / Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-medium border border-emerald-500/30">
              {currentMonthName}
            </span>
            <span className="text-xs text-slate-300">Financial Snapshot</span>
          </div>
          <h1 className="text-2xl font-bold mt-1 tracking-tight">
            Welcome back, {user?.fullName?.split(' ')[0] || 'User'}!
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Your finances are monitored and balanced in real-time.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenAddIncome}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white transition-colors shadow-sm"
          >
            <PlusCircle className="w-4 h-4" /> Add Income
          </button>
          <button
            onClick={onOpenAddExpense}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-rose-500 hover:bg-rose-600 text-white transition-colors shadow-sm"
          >
            <MinusCircle className="w-4 h-4" /> Add Expense
          </button>
        </div>
      </div>

      {/* Critical Alert Banner (if any) */}
      {activeAlerts.length > 0 && (
        <div className="space-y-2">
          {activeAlerts.map(alert => (
            <div 
              key={alert.id}
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                alert.severity === 'danger'
                  ? 'bg-rose-50/80 border-rose-200 text-rose-800'
                  : 'bg-amber-50/80 border-amber-200 text-amber-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {alert.severity === 'danger' ? (
                  <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <div>
                  <span className="font-bold">{alert.title}: </span>
                  <span>{alert.message}</span>
                </div>
              </div>
              <button
                onClick={() => onNavigate('budget')}
                className="font-bold underline hover:opacity-80 shrink-0"
              >
                View Budgets
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 4 Primary Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Net Current Balance */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Net Available Balance</span>
            <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tracking-tight">
            {currency}{Math.round(summary.netBalance).toLocaleString()}
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <span>Starting base: {currency}{user?.initialBalance.toLocaleString()}</span>
            <span className="text-emerald-600 font-semibold">Active</span>
          </div>
        </div>

        {/* Total Income */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Income Received</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-600 font-mono tracking-tight">
            +{currency}{Math.round(summary.totalIncome).toLocaleString()}
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <span>This Month: {currency}{Math.round(summary.monthlyIncome).toLocaleString()}</span>
            <span className="text-emerald-600 font-medium flex items-center">
              <ArrowUpRight className="w-3 h-3" /> Inflow
            </span>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Total Expenses Spent</span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-600 font-mono tracking-tight">
            -{currency}{Math.round(summary.totalExpense).toLocaleString()}
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <span>This Month: {currency}{Math.round(summary.monthlyExpense).toLocaleString()}</span>
            <span className="text-rose-600 font-medium flex items-center">
              <ArrowDownRight className="w-3 h-3" /> Outflow
            </span>
          </div>
        </div>

        {/* Savings Rate & Net Cashflow */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Monthly Savings Rate</span>
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tracking-tight">
            {summary.savingsRate}%
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
            <span>Saved: {currency}{Math.max(0, summary.monthlyRemaining).toLocaleString()}</span>
            <span className={`font-semibold ${summary.savingsRate >= 20 ? 'text-emerald-600' : 'text-amber-600'}`}>
              {summary.savingsRate >= 20 ? 'Healthy' : 'Caution'}
            </span>
          </div>
        </div>

      </div>

      {/* Middle Section: Budget Health Meter & Category Spending Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Overall Monthly Budget Progress Card */}
        <div className="lg:col-span-1 p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PiggyBank className="w-5 h-5 text-emerald-600" />
                <h2 className="text-sm font-bold text-slate-900">Monthly Budget Status</h2>
              </div>
              <button
                onClick={() => onNavigate('budget')}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
              >
                Manage →
              </button>
            </div>

            {overallBudget ? (
              <div className="mt-4 space-y-3">
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="text-xs text-slate-500">Spent so far:</span>
                    <p className="text-lg font-bold text-slate-900 font-mono">
                      {currency}{overallBudget.spent.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500">Target limit:</span>
                    <p className="text-sm font-semibold text-slate-600 font-mono">
                      {currency}{overallBudget.budget.monthlyLimit.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 rounded-full ${
                      overallBudget.isExceeded
                        ? 'bg-rose-500'
                        : overallBudget.isApproachingLimit
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, overallBudget.percentUsed)}%` }}
                  />
                </div>

                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">{overallBudget.percentUsed}% consumed</span>
                  <span className="font-semibold text-slate-700">
                    {currency}{overallBudget.remaining.toLocaleString()} remaining
                  </span>
                </div>

                {overallBudget.isExceeded && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    ⚠️ Spending limit exceeded by {currency}{(overallBudget.spent - overallBudget.budget.monthlyLimit).toLocaleString()}!
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6 py-6 text-center text-slate-400 text-xs">
                <p>No overall budget set for this month.</p>
                <button
                  onClick={() => onNavigate('budget')}
                  className="mt-2 text-xs font-bold text-emerald-600 hover:underline"
                >
                  Set a monthly spending limit
                </button>
              </div>
            )}
          </div>

          {/* Quick category mini-status */}
          <div className="mt-6 pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-700 mb-2.5">Category Budget Highlights</h3>
            <div className="space-y-2">
              {budgetStatuses
                .filter(b => b.budget.categoryId !== 'OVERALL')
                .slice(0, 3)
                .map(st => (
                  <div key={st.budget.id} className="text-xs">
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span className="font-medium">{st.budget.categoryName}</span>
                      <span>{currency}{st.spent.toLocaleString()} / {currency}{st.budget.monthlyLimit.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          st.isExceeded ? 'bg-rose-500' : st.isApproachingLimit ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, st.percentUsed)}%` }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Category-wise Expense Breakdown */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Category-Wise Expense Breakdown</h2>
              <p className="text-xs text-slate-500">Distribution across Food, Travel, Bills, Shopping, etc.</p>
            </div>
            <button
              onClick={() => onNavigate('expenses')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
            >
              All Expenses →
            </button>
          </div>

          <div className="space-y-3">
            {DEFAULT_EXPENSE_CATEGORIES.map(cat => {
              const spent = categorySpendingMap[cat.id] || 0;
              const totalExp = summary.totalExpense || 1;
              const percentage = Math.round((spent / totalExp) * 100);

              return (
                <div key={cat.id} className="group">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <span 
                        className="w-2.5 h-2.5 rounded-full" 
                        style={{ backgroundColor: cat.color }} 
                      />
                      <span className="font-semibold text-slate-700">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-800">
                        {currency}{spent.toLocaleString()}
                      </span>
                      <span className="text-slate-400 text-[11px] w-8 text-right font-mono">
                        {percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ 
                        width: `${Math.min(100, percentage)}%`,
                        backgroundColor: cat.color 
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Bottom Section: Recent Transactions Ledger Preview */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Recent Transactions</h2>
            <p className="text-xs text-slate-500">Latest income and expense entries</p>
          </div>
          <button
            onClick={() => onNavigate('transactions')}
            className="flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700"
          >
            <span>Full Ledger</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                <th className="pb-3 pr-4">Transaction ID</th>
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Description</th>
                <th className="pb-3 pr-4">Payment Mode</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentTransactions.slice(0, 6).map((txn) => (
                <tr key={txn.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 pr-4 font-mono font-medium text-slate-500">{txn.id}</td>
                  <td className="py-3 pr-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      txn.type === 'INCOME' 
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {txn.type}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-semibold text-slate-800">{txn.categoryName}</td>
                  <td className="py-3 pr-4 text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" /> {txn.date}
                  </td>
                  <td className="py-3 pr-4 text-slate-600 max-w-xs truncate">{txn.description || '—'}</td>
                  <td className="py-3 pr-4 text-slate-500">{txn.paymentMethod}</td>
                  <td className={`py-3 text-right font-mono font-bold ${
                    txn.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'
                  }`}>
                    {txn.type === 'INCOME' ? '+' : '-'}{currency}{txn.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

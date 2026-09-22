import React, { useState } from 'react';
import { 
  PiggyBank, 
  PlusCircle, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Edit3, 
  Trash2, 
  Calendar,
  DollarSign,
  TrendingDown,
  Bell
} from 'lucide-react';
import { Budget, BudgetStatus, User, FinancialAlert } from '../types';

interface BudgetViewProps {
  user: User | null;
  budgetStatuses: BudgetStatus[];
  alerts: FinancialAlert[];
  onOpenAddBudget: () => void;
  onEditBudget: (b: Budget) => void;
  onDeleteBudget: (b: Budget) => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({
  user,
  budgetStatuses,
  alerts,
  onOpenAddBudget,
  onEditBudget,
  onDeleteBudget,
}) => {
  const currency = user?.currency || '₹';
  const currentMonth = new Date().toISOString().substring(0, 7);

  const overallBudget = budgetStatuses.find(b => b.budget.categoryId === 'OVERALL');
  const categoryBudgets = budgetStatuses.filter(b => b.budget.categoryId !== 'OVERALL');

  const totalMonthlyLimit = categoryBudgets.reduce((acc, curr) => acc + curr.budget.monthlyLimit, 0);
  const totalMonthlySpent = categoryBudgets.reduce((acc, curr) => acc + curr.spent, 0);

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Budgeting & Alert Module</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure monthly caps and category-wise spending targets. Real-time warning alerts trigger at 80%+ utilization.
          </p>
        </div>

        <button
          id="budget-view-add-btn"
          onClick={onOpenAddBudget}
          className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
        >
          <PlusCircle className="w-4 h-4" /> Set New Budget Limit
        </button>
      </div>

      {/* Primary Overall Budget Hero Card */}
      {overallBudget ? (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                Month: {overallBudget.budget.month}
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-1">
                Overall Total Monthly Spending Ceiling
              </h2>
              <p className="text-xs text-slate-500">
                Covers all cumulative outflow transactions for this calendar month
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-xs text-slate-500">Allotted Ceiling</span>
                <p className="text-2xl font-bold text-slate-900 font-mono">
                  {currency}{overallBudget.budget.monthlyLimit.toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-1 border-l pl-3 border-slate-200">
                <button
                  onClick={() => onEditBudget(overallBudget.budget)}
                  className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  title="Edit Overall Limit"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDeleteBudget(overallBudget.budget)}
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  title="Remove Budget"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 space-y-3">
            <div className="flex justify-between items-end text-xs">
              <div>
                <span className="text-slate-500">Total Spent Outflow:</span>
                <span className="ml-1.5 font-bold font-mono text-slate-900 text-sm">
                  {currency}{overallBudget.spent.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Remaining Cushion:</span>
                <span className={`ml-1.5 font-bold font-mono text-sm ${
                  overallBudget.isExceeded ? 'text-rose-600' : 'text-emerald-600'
                }`}>
                  {currency}{overallBudget.remaining.toLocaleString()}
                </span>
              </div>
            </div>

            {/* High-visibility Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-4 p-0.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  overallBudget.isExceeded
                    ? 'bg-rose-500'
                    : overallBudget.isApproachingLimit
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, overallBudget.percentUsed)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{overallBudget.percentUsed}% of ceiling used</span>
              <span>Warning threshold: {overallBudget.budget.alertThreshold}%</span>
            </div>

            {overallBudget.isExceeded && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                Spending has exceeded your monthly spending ceiling by {currency}{(overallBudget.spent - overallBudget.budget.monthlyLimit).toLocaleString()}!
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center space-y-2">
          <PiggyBank className="w-8 h-8 text-slate-400 mx-auto" />
          <h2 className="text-sm font-bold text-slate-800">No Overall Monthly Budget Configured</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Setting an overall spending limit helps prevent lifestyle inflation and keeps your savings goals on track.
          </p>
          <button
            onClick={onOpenAddBudget}
            className="mt-2 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold"
          >
            <PlusCircle className="w-3.5 h-3.5" /> Set Overall Ceiling
          </button>
        </div>
      )}

      {/* Category-Wise Budgets Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-slate-900">Category-Wise Budgets</h2>
          <span className="text-xs text-slate-500">{categoryBudgets.length} Category targets active</span>
        </div>

        {categoryBudgets.length === 0 ? (
          <div className="p-8 rounded-2xl bg-white border border-slate-200 text-center text-slate-400 text-xs">
            No category budgets created yet. Click "Set New Budget Limit" above to configure targets for Food, Shopping, Bills, etc.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categoryBudgets.map(status => (
              <div 
                key={status.budget.id}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs hover:shadow-xs transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{status.budget.categoryName}</h3>
                      <span className="text-[11px] text-slate-400">Month: {status.budget.month}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEditBudget(status.budget)}
                        className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                        title="Edit Target"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteBudget(status.budget)}
                        className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        title="Delete Target"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-500">Spent:</span>
                      <span className="font-mono font-bold text-slate-800">
                        {currency}{status.spent.toLocaleString()} / {currency}{status.budget.monthlyLimit.toLocaleString()}
                      </span>
                    </div>

                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          status.isExceeded
                            ? 'bg-rose-500'
                            : status.isApproachingLimit
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(100, status.percentUsed)}%` }}
                      />
                    </div>

                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-slate-500">{status.percentUsed}% consumed</span>
                      <span className={`font-semibold ${status.isExceeded ? 'text-rose-600' : 'text-slate-700'}`}>
                        {currency}{status.remaining.toLocaleString()} left
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1 text-slate-500">
                    <Bell className="w-3 h-3 text-slate-400" /> Alert at {status.budget.alertThreshold}%
                  </span>
                  {status.isExceeded ? (
                    <span className="text-rose-600 font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Exceeded
                    </span>
                  ) : status.isApproachingLimit ? (
                    <span className="text-amber-600 font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Warning
                    </span>
                  ) : (
                    <span className="text-emerald-600 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Safe
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Alert Notification Log History */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-bold text-slate-900">System Alert & Warning Log</h2>
          </div>
          <span className="text-xs text-slate-500">{alerts.length} total notifications logged</span>
        </div>

        <div className="divide-y divide-slate-100 text-xs">
          {alerts.length === 0 ? (
            <p className="py-6 text-center text-slate-400">
              No alert logs triggered yet. All expenses are well within designated thresholds!
            </p>
          ) : (
            alerts.map(a => (
              <div key={a.id} className="py-3 flex items-start gap-3">
                {a.severity === 'danger' && <ShieldAlert className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />}
                {a.severity === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />}
                {a.severity === 'info' && <CheckCircle2 className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />}
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{a.title}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(a.createdAt).toLocaleDateString()} {new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-0.5">{a.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};

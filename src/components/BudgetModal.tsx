import React, { useState, useEffect } from 'react';
import { X, PiggyBank, Bell, Calendar, Tag } from 'lucide-react';
import { Budget, User } from '../types';
import { DEFAULT_EXPENSE_CATEGORIES } from '../data/categories';

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (budget: Omit<Budget, 'id'> & { id?: string }) => void;
  editingBudget?: Budget | null;
  user: User | null;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingBudget,
  user,
}) => {
  const currentMonth = new Date().toISOString().substring(0, 7);
  const [categoryId, setCategoryId] = useState<string>('OVERALL');
  const [monthlyLimit, setMonthlyLimit] = useState<string>('');
  const [month, setMonth] = useState<string>(currentMonth);
  const [alertThreshold, setAlertThreshold] = useState<number>(80);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (editingBudget) {
      setCategoryId(editingBudget.categoryId);
      setMonthlyLimit(editingBudget.monthlyLimit.toString());
      setMonth(editingBudget.month);
      setAlertThreshold(editingBudget.alertThreshold || 80);
    } else {
      setCategoryId('OVERALL');
      setMonthlyLimit('');
      setMonth(currentMonth);
      setAlertThreshold(80);
    }
    setError('');
  }, [editingBudget, isOpen, currentMonth]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const limit = parseFloat(monthlyLimit);
    if (isNaN(limit) || limit <= 0) {
      setError('Please enter a valid budget limit greater than 0.');
      return;
    }

    let categoryName = 'Overall Monthly Spending';
    if (categoryId !== 'OVERALL') {
      const cat = DEFAULT_EXPENSE_CATEGORIES.find(c => c.id === categoryId);
      categoryName = cat ? cat.name : 'Category';
    }

    onSubmit({
      id: editingBudget?.id,
      userId: user?.id || 'usr-001',
      categoryId,
      categoryName,
      monthlyLimit: limit,
      month,
      alertThreshold,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div 
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {editingBudget ? 'Edit Spending Budget' : 'Configure Spending Budget'}
              </h2>
              <p className="text-xs text-slate-500">Set real-time alert thresholds</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-xs rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-medium">
              {error}
            </div>
          )}

          {/* Scope Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-slate-400" /> Budget Scope / Category *
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-slate-800"
            >
              <option value="OVERALL">🌟 Overall Total Monthly Budget</option>
              {DEFAULT_EXPENSE_CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>
                  {cat.name} Category
                </option>
              ))}
            </select>
          </div>

          {/* Monthly Limit & Month */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Limit Amount ({user?.currency || '₹'}) *
              </label>
              <input
                type="number"
                step="100"
                min="1"
                required
                placeholder="e.g. 15000"
                value={monthlyLimit}
                onChange={(e) => setMonthlyLimit(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-slate-900 font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> Month *
              </label>
              <input
                type="month"
                required
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-slate-800"
              />
            </div>
          </div>

          {/* Alert Threshold Slider */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
              <span className="flex items-center gap-1">
                <Bell className="w-3.5 h-3.5 text-amber-500" /> Warning Trigger Threshold
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold font-mono">
                {alertThreshold}%
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              step="5"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(Number(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <p className="mt-2 text-[11px] text-slate-500 leading-normal">
              You will receive an automated notification banner as soon as spending in this category reaches or crosses {alertThreshold}% of the limit.
            </p>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-xs"
            >
              {editingBudget ? 'Update Budget' : 'Save Budget Target'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

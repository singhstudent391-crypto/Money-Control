import React, { useState, useMemo } from 'react';
import { 
  TrendingDown, 
  PlusCircle, 
  Search, 
  Filter, 
  Calendar, 
  Edit3, 
  Trash2, 
  Download,
  CreditCard,
  PieChart
} from 'lucide-react';
import { Transaction, User } from '../types';
import { DEFAULT_EXPENSE_CATEGORIES } from '../data/categories';
import { downloadCSV } from '../services/storageService';

interface ExpenseViewProps {
  user: User | null;
  transactions: Transaction[];
  onOpenAddExpense: () => void;
  onEditExpense: (t: Transaction) => void;
  onDeleteExpense: (t: Transaction) => void;
}

export const ExpenseView: React.FC<ExpenseViewProps> = ({
  user,
  transactions,
  onOpenAddExpense,
  onEditExpense,
  onDeleteExpense,
}) => {
  const currency = user?.currency || '₹';
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const expenseTxns = useMemo(() => {
    return transactions.filter(t => t.type === 'EXPENSE');
  }, [transactions]);

  const filteredExpenses = useMemo(() => {
    return expenseTxns.filter(t => {
      const matchesSearch = 
        t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.categoryName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.id.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesCategory = selectedCategory === 'ALL' || t.categoryId === selectedCategory;
      const matchesStart = !startDate || t.date >= startDate;
      const matchesEnd = !endDate || t.date <= endDate;

      return matchesSearch && matchesCategory && matchesStart && matchesEnd;
    });
  }, [expenseTxns, searchTerm, selectedCategory, startDate, endDate]);

  const totalFilteredExpense = filteredExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  // Group by category for visual distribution
  const categoryTotals: { [key: string]: number } = {};
  filteredExpenses.forEach(t => {
    categoryTotals[t.categoryName] = (categoryTotals[t.categoryName] || 0) + t.amount;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      
      {/* Header & KPI Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
              <TrendingDown className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Expense Management</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Log and categorize daily living costs across Food, Travel, Bills, Shopping, Healthcare, Education, and Entertainment.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => downloadCSV(filteredExpenses, 'moneycontrol_expense_records.csv')}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" /> Export CSV
          </button>
          <button
            id="expense-view-add-btn"
            onClick={onOpenAddExpense}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-xs"
          >
            <PlusCircle className="w-4 h-4" /> Record New Expense
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500">Total Filtered Spending</span>
          <div className="mt-1 text-2xl font-bold text-rose-600 font-mono">
            {currency}{totalFilteredExpense.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400">Across {filteredExpenses.length} expense items</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500">Top Spending Category</span>
          <div className="mt-1 text-lg font-bold text-slate-900 truncate">
            {Object.keys(categoryTotals).length > 0
              ? Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0][0]
              : 'N/A'}
          </div>
          <span className="text-[11px] text-slate-400">Largest expense drain</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500">Average Expense</span>
          <div className="mt-1 text-2xl font-bold text-slate-900 font-mono">
            {currency}
            {filteredExpenses.length > 0 
              ? Math.round(totalFilteredExpense / filteredExpenses.length).toLocaleString()
              : 0}
          </div>
          <span className="text-[11px] text-slate-400">Mean outflow per record</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search description, ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-hidden focus:ring-2 focus:ring-rose-500"
          >
            <option value="ALL">All Categories (Food, Travel, Bills...)</option>
            {DEFAULT_EXPENSE_CATEGORIES.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          {/* Start Date */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-500 shrink-0">From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 text-slate-700"
            />
          </div>

          {/* End Date */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-500 shrink-0">To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 text-slate-700"
            />
          </div>
        </div>

        {(searchTerm || selectedCategory !== 'ALL' || startDate || endDate) && (
          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <span>Showing filtered results</span>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('ALL');
                setStartDate('');
                setEndDate('');
              }}
              className="text-rose-600 font-semibold hover:underline"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Expense Table */}
      <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-semibold">
                <th className="pb-3 pr-4">Txn ID</th>
                <th className="pb-3 pr-4">Category</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Description</th>
                <th className="pb-3 pr-4">Payment Mode</th>
                <th className="pb-3 pr-4 text-right">Amount</th>
                <th className="pb-3 text-center w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredExpenses.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No expense records found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredExpenses.map((txn) => (
                  <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 pr-4 font-mono font-medium text-slate-500">{txn.id}</td>
                    <td className="py-3 pr-4 font-semibold text-slate-800">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">
                        {txn.categoryName}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-600">{txn.date}</td>
                    <td className="py-3 pr-4 text-slate-700 max-w-sm truncate">{txn.description || '—'}</td>
                    <td className="py-3 pr-4 text-slate-500">{txn.paymentMethod}</td>
                    <td className="py-3 pr-4 text-right font-mono font-bold text-rose-600">
                      -{currency}{txn.amount.toLocaleString()}
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => onEditExpense(txn)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Edit Expense"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteExpense(txn)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete Expense"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

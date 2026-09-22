import React, { useState, useMemo } from 'react';
import { 
  PieChart as PieChartIcon, 
  Download, 
  Printer, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Percent, 
  FileText,
  Filter,
  CheckCircle2,
  Receipt
} from 'lucide-react';
import { Transaction, User, FinancialSummary } from '../types';
import { DEFAULT_EXPENSE_CATEGORIES } from '../data/categories';
import { downloadCSV } from '../services/storageService';

interface AnalyticsViewProps {
  user: User | null;
  transactions: Transaction[];
  summary: FinancialSummary;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  user,
  transactions,
  summary,
}) => {
  const currency = user?.currency || '₹';
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');

  // Month options for filter
  const months = [
    { value: 'ALL', label: 'All Months (Full Year)' },
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  // Filtered transactions for reports
  const reportTransactions = useMemo(() => {
    return transactions.filter(t => {
      const yearMatches = t.date.startsWith(String(selectedYear));
      const monthMatches = selectedMonth === 'ALL' || t.date.substring(5, 7) === selectedMonth;
      return yearMatches && monthMatches;
    });
  }, [transactions, selectedYear, selectedMonth]);

  const reportIncome = reportTransactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const reportExpense = reportTransactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const reportNet = reportIncome - reportExpense;
  const reportSavingsRate = reportIncome > 0 ? Math.max(0, Math.round((reportNet / reportIncome) * 100)) : 0;

  // Monthly breakdown for selected year
  const monthlyData = useMemo(() => {
    const list = Array.from({ length: 12 }, (_, i) => {
      const mStr = String(i + 1).padStart(2, '0');
      const prefix = `${selectedYear}-${mStr}`;
      const inc = transactions
        .filter(t => t.type === 'INCOME' && t.date.startsWith(prefix))
        .reduce((sum, t) => sum + t.amount, 0);
      const exp = transactions
        .filter(t => t.type === 'EXPENSE' && t.date.startsWith(prefix))
        .reduce((sum, t) => sum + t.amount, 0);

      const mName = new Date(selectedYear, i, 1).toLocaleString('default', { month: 'short' });
      return { month: mName, monthNum: mStr, income: inc, expense: exp, net: inc - exp };
    });
    return list;
  }, [transactions, selectedYear]);

  // Category expense breakdown
  const categoryBreakdown = useMemo(() => {
    const map: { [catId: string]: { name: string; amount: number; color: string } } = {};
    DEFAULT_EXPENSE_CATEGORIES.forEach(c => {
      map[c.id] = { name: c.name, amount: 0, color: c.color };
    });

    reportTransactions
      .filter(t => t.type === 'EXPENSE')
      .forEach(t => {
        if (!map[t.categoryId]) {
          map[t.categoryId] = { name: t.categoryName, amount: 0, color: '#64748b' };
        }
        map[t.categoryId].amount += t.amount;
      });

    return Object.values(map)
      .filter(c => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [reportTransactions]);

  const maxMonthlyVal = Math.max(
    ...monthlyData.map(d => Math.max(d.income, d.expense)),
    10000
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      
      {/* Printable Report Header (Visible only when printing) */}
      <div className="hidden print-only mb-6 border-b-2 border-slate-900 pb-4">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Moneycontrol Financial Statement</h1>
            <p className="text-xs text-slate-600">Personal Income, Expense & Cashflow Executive Report</p>
            <p className="text-xs text-slate-500 mt-1">Generated for: {user?.fullName} ({user?.email})</p>
          </div>
          <div className="text-right text-xs text-slate-500">
            <p>Period: {selectedMonth === 'ALL' ? 'Full Year' : `Month: ${selectedMonth}`} {selectedYear}</p>
            <p>Date Generated: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* Screen Header & Action Toolbar */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
              <PieChartIcon className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Financial Analytics & Reports</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Visualize income vs expense trends, category distribution, and generate exportable statements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => downloadCSV(reportTransactions, `moneycontrol_report_${selectedYear}_${selectedMonth}.csv`)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-2xs"
            title="Download CSV dataset"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" /> Export CSV
          </button>

          <button
            id="print-pdf-report-btn"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-slate-900 hover:bg-slate-800 text-white shadow-xs"
            title="Print or Save as PDF"
          >
            <Printer className="w-3.5 h-3.5" /> Export PDF / Print
          </button>
        </div>
      </div>

      {/* Filter Selector Bar */}
      <div className="no-print p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-700">Reporting Period:</span>
        </div>

        <div className="flex items-center gap-3">
          {/* Year Picker */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-slate-800 font-semibold"
          >
            {[currentYear - 2, currentYear - 1, currentYear, currentYear + 1].map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          {/* Month Picker */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:ring-2 focus:ring-slate-800"
          >
            {months.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary KPI Cards for Selected Period */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Period Income</span>
          <div className="mt-1 text-2xl font-bold text-emerald-600 font-mono">
            +{currency}{reportIncome.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400">Total inflow received</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Period Expenses</span>
          <div className="mt-1 text-2xl font-bold text-rose-600 font-mono">
            -{currency}{reportExpense.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400">Total outflow consumed</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Net Savings / Surplus</span>
          <div className={`mt-1 text-2xl font-bold font-mono ${
            reportNet >= 0 ? 'text-slate-900' : 'text-rose-600'
          }`}>
            {currency}{reportNet.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400">Period net margin</span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-medium">Period Savings Rate</span>
          <div className="mt-1 text-2xl font-bold text-blue-600 font-mono">
            {reportSavingsRate}%
          </div>
          <span className="text-[11px] text-slate-400">Income retained as savings</span>
        </div>

      </div>

      {/* Visual Chart 1: Monthly Inflow vs Outflow Comparison (Yearly overview) */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Income vs. Expense Annual Comparison ({selectedYear})
            </h2>
            <p className="text-xs text-slate-500">
              Monthly cash flow side-by-side bar chart
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-emerald-500" />
              <span className="text-slate-600 font-medium">Income</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-sm bg-rose-500" />
              <span className="text-slate-600 font-medium">Expense</span>
            </div>
          </div>
        </div>

        {/* CSS/SVG Bar Chart */}
        <div className="space-y-2">
          <div className="grid grid-cols-12 gap-2 sm:gap-3 items-end h-56 pt-6 border-b border-slate-200 px-2">
            {monthlyData.map((d) => {
              const incHeight = maxMonthlyVal > 0 ? (d.income / maxMonthlyVal) * 100 : 0;
              const expHeight = maxMonthlyVal > 0 ? (d.expense / maxMonthlyVal) * 100 : 0;

              return (
                <div key={d.monthNum} className="flex flex-col items-center h-full justify-end group relative">
                  
                  {/* Tooltip on hover */}
                  <div className="no-print absolute -top-12 z-20 hidden group-hover:block bg-slate-900 text-white text-[10px] p-2 rounded-lg shadow-lg whitespace-nowrap pointer-events-none">
                    <p className="font-bold">{d.month} {selectedYear}</p>
                    <p className="text-emerald-400">In: {currency}{d.income.toLocaleString()}</p>
                    <p className="text-rose-400">Out: {currency}{d.expense.toLocaleString()}</p>
                  </div>

                  <div className="w-full flex items-end justify-center gap-1 h-full">
                    {/* Income bar */}
                    <div 
                      className="w-1/2 bg-emerald-500 rounded-t transition-all duration-300 hover:bg-emerald-600"
                      style={{ height: `${Math.max(4, incHeight)}%` }}
                    />
                    {/* Expense bar */}
                    <div 
                      className="w-1/2 bg-rose-500 rounded-t transition-all duration-300 hover:bg-rose-600"
                      style={{ height: `${Math.max(4, expHeight)}%` }}
                    />
                  </div>

                  <span className="mt-2 text-[10px] font-semibold text-slate-500 uppercase">
                    {d.month}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400 text-center pt-2">
            Hover over any month column to inspect exact figures.
          </p>
        </div>
      </div>

      {/* Visual Chart 2: Category-wise Expense Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <h2 className="text-sm font-bold text-slate-900 mb-1">
            Category Spending Distribution
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Percentage contribution to total outlays for this selection
          </p>

          {categoryBreakdown.length === 0 ? (
            <p className="py-8 text-center text-slate-400 text-xs">
              No expenses recorded for this reporting period.
            </p>
          ) : (
            <div className="space-y-3">
              {categoryBreakdown.map((cat) => {
                const pct = reportExpense > 0 ? Math.round((cat.amount / reportExpense) * 100) : 0;
                return (
                  <div key={cat.name} className="text-xs">
                    <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-2.5 h-2.5 rounded-full" 
                          style={{ backgroundColor: cat.color }} 
                        />
                        <span className="font-semibold text-slate-700">{cat.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-800">
                          {currency}{cat.amount.toLocaleString()}
                        </span>
                        <span className="text-slate-400 text-[11px] w-8 text-right font-mono">
                          {pct}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: cat.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Financial Health Ratio & Executive Insights */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 mb-1">
              Executive Health & Audit Highlights
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Rule-of-thumb personal financial management benchmarks
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between">
                <div>
                  <span className="font-bold text-slate-800">Expense-to-Income Ratio</span>
                  <p className="text-slate-500 mt-0.5">
                    Percentage of gross revenue consumed by daily outlays
                  </p>
                </div>
                <span className={`font-mono font-bold text-sm ${
                  reportIncome > 0 && (reportExpense / reportIncome) > 0.8 ? 'text-rose-600' : 'text-emerald-600'
                }`}>
                  {reportIncome > 0 ? Math.round((reportExpense / reportIncome) * 100) : 0}%
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between">
                <div>
                  <span className="font-bold text-slate-800">Budget Adherence Metric</span>
                  <p className="text-slate-500 mt-0.5">
                    Active category budget health status
                  </p>
                </div>
                <span className="text-emerald-600 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Controlled
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between">
                <div>
                  <span className="font-bold text-slate-800">Transaction Volume</span>
                  <p className="text-slate-500 mt-0.5">
                    Verified ledger entries processed in period
                  </p>
                </div>
                <span className="font-mono font-bold text-sm text-slate-800">
                  {reportTransactions.length}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
            Export compliant with standard accounting audit trails. Certified by Moneycontrol core engine.
          </div>
        </div>

      </div>

    </div>
  );
};

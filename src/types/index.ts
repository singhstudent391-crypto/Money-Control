export type TransactionType = 'INCOME' | 'EXPENSE';

export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Credit Card' | 'Debit Card' | 'UPI' | 'Other';

export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  currency: string; // e.g. '₹' or '$'
  initialBalance: number;
  phone?: string;
  occupation?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  categoryId: string;
  categoryName: string;
  amount: number;
  date: string; // YYYY-MM-DD
  description: string;
  paymentMethod: PaymentMethod;
  createdAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  categoryId: string; // category id or 'OVERALL'
  categoryName: string;
  monthlyLimit: number;
  month: string; // YYYY-MM
  alertThreshold: number; // e.g. 80 (%)
}

export interface BudgetStatus {
  budget: Budget;
  spent: number;
  remaining: number;
  percentUsed: number;
  isApproachingLimit: boolean; // >= 80%
  isExceeded: boolean; // > 100%
}

export interface FinancialAlert {
  id: string;
  userId: string;
  budgetId?: string;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'danger';
  isRead: boolean;
  createdAt: string;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  savingsRate: number;
  monthlyIncome: number;
  monthlyExpense: number;
  monthlyRemaining: number;
  transactionCount: number;
}

export interface TestCase {
  id: string;
  module: string;
  scenario: string;
  input: string;
  expectedResult: string;
  actualResult: string;
  status: 'PASS' | 'FAIL' | 'BLOCKED';
}

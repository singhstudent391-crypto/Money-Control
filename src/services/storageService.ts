import { User, Transaction, Budget, FinancialAlert, BudgetStatus, FinancialSummary } from '../types';
import { INITIAL_USER, INITIAL_TRANSACTIONS, INITIAL_BUDGETS, INITIAL_ALERTS } from '../data/sampleData';

const STORAGE_KEYS = {
  CURRENT_USER: 'moneycontrol_current_user',
  USERS_LIST: 'moneycontrol_users_list',
  TRANSACTIONS: 'moneycontrol_transactions',
  BUDGETS: 'moneycontrol_budgets',
  ALERTS: 'moneycontrol_alerts',
};

// Initialize default state in localStorage if not already present
export const initializeStorage = () => {
  if (typeof window === 'undefined') return;

  if (!localStorage.getItem(STORAGE_KEYS.USERS_LIST)) {
    localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify([INITIAL_USER]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER)) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(INITIAL_USER));
  }

  if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
  }

  if (!localStorage.getItem(STORAGE_KEYS.BUDGETS)) {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(INITIAL_BUDGETS));
  }

  if (!localStorage.getItem(STORAGE_KEYS.ALERTS)) {
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(INITIAL_ALERTS));
  }
};

// --- AUTHENTICATION & USER MANAGEMENT ---

export const getCurrentUser = (): User | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const setCurrentUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  }
};

export const getAllUsers = (): User[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS_LIST);
    return raw ? JSON.parse(raw) : [INITIAL_USER];
  } catch {
    return [INITIAL_USER];
  }
};

export const loginUser = (email: string, password: string): { success: boolean; message: string; user?: User } => {
  const users = getAllUsers();
  const trimmedEmail = email.trim().toLowerCase();
  const user = users.find(u => u.email.toLowerCase() === trimmedEmail);

  if (!user) {
    return { success: false, message: 'No account found with this email address.' };
  }

  // Simulated hash check: Accept default or valid password
  if (password.length < 4) {
    return { success: false, message: 'Password must be at least 4 characters.' };
  }

  setCurrentUser(user);
  return { success: true, message: 'Login successful! Welcome back.', user };
};

export const registerUser = (
  fullName: string,
  email: string,
  password: string,
  currency: string = '₹',
  initialBalance: number = 0
): { success: boolean; message: string; user?: User } => {
  const users = getAllUsers();
  const trimmedEmail = email.trim().toLowerCase();

  if (users.some(u => u.email.toLowerCase() === trimmedEmail)) {
    return { success: false, message: 'An account with this email already exists.' };
  }

  const newUser: User = {
    id: `usr-${Date.now()}`,
    fullName: fullName.trim(),
    email: trimmedEmail,
    passwordHash: 'hashed_' + Date.now(),
    currency,
    initialBalance: Number(initialBalance) || 0,
    createdAt: new Date().toISOString(),
  };

  const updatedUsers = [...users, newUser];
  localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(updatedUsers));
  setCurrentUser(newUser);

  // Seed default budget for new user
  const currentMonth = new Date().toISOString().substring(0, 7);
  const defaultBudget: Budget = {
    id: `bdg-${Date.now()}`,
    userId: newUser.id,
    categoryId: 'OVERALL',
    categoryName: 'Overall Monthly Spending',
    monthlyLimit: 30000,
    month: currentMonth,
    alertThreshold: 80,
  };
  const budgets = getBudgets(newUser.id);
  saveBudgets([...budgets, defaultBudget]);

  return { success: true, message: 'Registration successful!', user: newUser };
};

export const resetPassword = (email: string, newPassword: string): { success: boolean; message: string } => {
  const users = getAllUsers();
  const trimmedEmail = email.trim().toLowerCase();
  const userIndex = users.findIndex(u => u.email.toLowerCase() === trimmedEmail);

  if (userIndex === -1) {
    return { success: false, message: 'No account found with that email address.' };
  }

  users[userIndex].passwordHash = 'hashed_' + Date.now();
  localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(users));

  const current = getCurrentUser();
  if (current && current.email.toLowerCase() === trimmedEmail) {
    setCurrentUser(users[userIndex]);
  }

  return { success: true, message: 'Password has been successfully updated. You can now login.' };
};

export const updateProfile = (userId: string, updates: Partial<User>): User | null => {
  const users = getAllUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return null;

  const updated = { ...users[idx], ...updates };
  users[idx] = updated;
  localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify(users));
  setCurrentUser(updated);
  return updated;
};

// --- TRANSACTIONS CRUD ---

export const getTransactions = (userId?: string): Transaction[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    const all: Transaction[] = raw ? JSON.parse(raw) : INITIAL_TRANSACTIONS;
    if (!userId) return all;
    return all.filter(t => t.userId === userId);
  } catch {
    return [];
  }
};

export const saveTransactions = (transactions: Transaction[]) => {
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
};

export const addTransaction = (t: Omit<Transaction, 'id' | 'createdAt'>): Transaction => {
  const all = getTransactions();
  const newId = `TXN-${Math.floor(1000 + Math.random() * 9000)}`;
  const newTxn: Transaction = {
    ...t,
    id: newId,
    createdAt: new Date().toISOString(),
  };

  const updated = [newTxn, ...all];
  saveTransactions(updated);

  // Check budget alert after expense
  if (t.type === 'EXPENSE') {
    evaluateBudgetsAndAlerts(t.userId, t.date.substring(0, 7));
  }

  return newTxn;
};

export const updateTransaction = (updatedTxn: Transaction): boolean => {
  const all = getTransactions();
  const idx = all.findIndex(t => t.id === updatedTxn.id);
  if (idx === -1) return false;

  all[idx] = updatedTxn;
  saveTransactions(all);

  if (updatedTxn.type === 'EXPENSE') {
    evaluateBudgetsAndAlerts(updatedTxn.userId, updatedTxn.date.substring(0, 7));
  }

  return true;
};

export const deleteTransaction = (id: string): boolean => {
  const all = getTransactions();
  const target = all.find(t => t.id === id);
  const filtered = all.filter(t => t.id !== id);
  saveTransactions(filtered);

  if (target && target.type === 'EXPENSE') {
    evaluateBudgetsAndAlerts(target.userId, target.date.substring(0, 7));
  }

  return true;
};

// --- BUDGETS & ALERTS ---

export const getBudgets = (userId?: string): Budget[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BUDGETS);
    const all: Budget[] = raw ? JSON.parse(raw) : INITIAL_BUDGETS;
    if (!userId) return all;
    return all.filter(b => b.userId === userId);
  } catch {
    return [];
  }
};

export const saveBudgets = (budgets: Budget[]) => {
  localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
};

export const saveOrUpdateBudget = (budget: Omit<Budget, 'id'> & { id?: string }): Budget => {
  const all = getBudgets();
  let result: Budget;

  if (budget.id) {
    const idx = all.findIndex(b => b.id === budget.id);
    if (idx !== -1) {
      all[idx] = { ...all[idx], ...budget, id: budget.id };
      result = all[idx];
    } else {
      result = { ...budget, id: `bdg-${Date.now()}` };
      all.push(result);
    }
  } else {
    // Check if duplicate for same user, category, and month
    const existingIdx = all.findIndex(
      b => b.userId === budget.userId && b.categoryId === budget.categoryId && b.month === budget.month
    );
    if (existingIdx !== -1) {
      all[existingIdx].monthlyLimit = budget.monthlyLimit;
      all[existingIdx].alertThreshold = budget.alertThreshold;
      result = all[existingIdx];
    } else {
      result = { ...budget, id: `bdg-${Date.now()}` };
      all.push(result);
    }
  }

  saveBudgets(all);
  evaluateBudgetsAndAlerts(budget.userId, budget.month);
  return result;
};

export const deleteBudget = (id: string): boolean => {
  const all = getBudgets();
  const filtered = all.filter(b => b.id !== id);
  saveBudgets(filtered);
  return true;
};

// --- REAL-TIME BUDGET STATUS CALCULATION ---

export const getBudgetStatuses = (userId: string, month: string): BudgetStatus[] => {
  const budgets = getBudgets(userId).filter(b => b.month === month);
  const transactions = getTransactions(userId).filter(t => t.type === 'EXPENSE' && t.date.startsWith(month));

  return budgets.map(b => {
    let spent = 0;
    if (b.categoryId === 'OVERALL') {
      spent = transactions.reduce((acc, curr) => acc + curr.amount, 0);
    } else {
      spent = transactions
        .filter(t => t.categoryId === b.categoryId)
        .reduce((acc, curr) => acc + curr.amount, 0);
    }

    const remaining = Math.max(0, b.monthlyLimit - spent);
    const percentUsed = b.monthlyLimit > 0 ? (spent / b.monthlyLimit) * 100 : 0;
    const isApproachingLimit = percentUsed >= (b.alertThreshold || 80) && percentUsed < 100;
    const isExceeded = percentUsed >= 100;

    return {
      budget: b,
      spent,
      remaining,
      percentUsed: Math.round(percentUsed * 10) / 10,
      isApproachingLimit,
      isExceeded,
    };
  });
};

// --- ALERTS SYSTEM ---

export const getAlerts = (userId?: string): FinancialAlert[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ALERTS);
    const all: FinancialAlert[] = raw ? JSON.parse(raw) : INITIAL_ALERTS;
    if (!userId) return all;
    return all.filter(a => a.userId === userId);
  } catch {
    return [];
  }
};

export const saveAlerts = (alerts: FinancialAlert[]) => {
  localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
};

export const markAlertAsRead = (alertId: string) => {
  const alerts = getAlerts();
  const idx = alerts.findIndex(a => a.id === alertId);
  if (idx !== -1) {
    alerts[idx].isRead = true;
    saveAlerts(alerts);
  }
};

export const markAllAlertsAsRead = (userId: string) => {
  const alerts = getAlerts();
  const updated = alerts.map(a => (a.userId === userId ? { ...a, isRead: true } : a));
  saveAlerts(updated);
};

export const clearAlerts = (userId: string) => {
  const alerts = getAlerts();
  const filtered = alerts.filter(a => a.userId !== userId);
  saveAlerts(filtered);
};

export const evaluateBudgetsAndAlerts = (userId: string, month: string) => {
  const statuses = getBudgetStatuses(userId, month);
  const currentAlerts = getAlerts(userId);
  const newAlerts: FinancialAlert[] = [...currentAlerts];

  statuses.forEach(st => {
    if (st.isExceeded) {
      const existing = currentAlerts.find(
        a => a.budgetId === st.budget.id && a.severity === 'danger' && a.title.includes('Exceeded')
      );
      if (!existing) {
        newAlerts.unshift({
          id: `alt-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
          userId,
          budgetId: st.budget.id,
          title: `${st.budget.categoryName} Budget Exceeded!`,
          message: `Spending reached ₹${st.spent.toLocaleString()} which exceeds the limit of ₹${st.budget.monthlyLimit.toLocaleString()} by ₹${(st.spent - st.budget.monthlyLimit).toLocaleString()}.`,
          severity: 'danger',
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
    } else if (st.isApproachingLimit) {
      const existing = currentAlerts.find(
        a => a.budgetId === st.budget.id && a.title.includes('Approaching')
      );
      if (!existing) {
        newAlerts.unshift({
          id: `alt-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
          userId,
          budgetId: st.budget.id,
          title: `${st.budget.categoryName} Budget Approaching Limit`,
          message: `You have consumed ${st.percentUsed}% of your ₹${st.budget.monthlyLimit.toLocaleString()} monthly budget.`,
          severity: 'warning',
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
    }
  });

  saveAlerts(newAlerts);
};

// --- FINANCIAL SUMMARY & METRICS ---

export const getFinancialSummary = (userId: string, currentMonthStr?: string): FinancialSummary => {
  const user = getCurrentUser();
  const txns = getTransactions(userId);
  const initialBal = user?.initialBalance || 0;

  const totalIncome = txns
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = txns
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = initialBal + totalIncome - totalExpense;

  const month = currentMonthStr || new Date().toISOString().substring(0, 7);
  const monthlyTxns = txns.filter(t => t.date.startsWith(month));

  const monthlyIncome = monthlyTxns
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = monthlyTxns
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyRemaining = monthlyIncome - monthlyExpense;
  const savingsRate = monthlyIncome > 0 ? Math.max(0, Math.round((monthlyRemaining / monthlyIncome) * 100)) : 0;

  return {
    totalIncome,
    totalExpense,
    netBalance,
    savingsRate,
    monthlyIncome,
    monthlyExpense,
    monthlyRemaining,
    transactionCount: txns.length,
  };
};

// --- EXPORT UTILITIES (CSV & JSON) ---

export const downloadCSV = (transactions: Transaction[], filename: string = 'moneycontrol_transactions.csv') => {
  const headers = ['Transaction ID', 'Type', 'Category', 'Amount', 'Date', 'Description', 'Payment Method'];
  const rows = transactions.map(t => [
    t.id,
    t.type,
    `"${t.categoryName.replace(/"/g, '""')}"`,
    t.amount,
    t.date,
    `"${(t.description || '').replace(/"/g, '""')}"`,
    `"${t.paymentMethod}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const exportAllDataJSON = () => {
  const data = {
    exportDate: new Date().toISOString(),
    system: 'Moneycontrol Personal Expense Tracker',
    user: getCurrentUser(),
    transactions: getTransactions(),
    budgets: getBudgets(),
    alerts: getAlerts(),
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `moneycontrol_backup_${new Date().toISOString().substring(0, 10)}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const resetToSampleData = () => {
  localStorage.setItem(STORAGE_KEYS.USERS_LIST, JSON.stringify([INITIAL_USER]));
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(INITIAL_USER));
  localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(INITIAL_TRANSACTIONS));
  localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(INITIAL_BUDGETS));
  localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(INITIAL_ALERTS));
};

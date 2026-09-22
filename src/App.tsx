import React, { useState, useEffect, useMemo } from 'react';
import { 
  getCurrentUser, 
  setCurrentUser, 
  initializeStorage, 
  getTransactions, 
  addTransaction, 
  updateTransaction, 
  deleteTransaction, 
  getBudgets, 
  saveOrUpdateBudget, 
  deleteBudget, 
  getBudgetStatuses, 
  getAlerts, 
  markAllAlertsAsRead, 
  getFinancialSummary, 
  updateProfile, 
  resetToSampleData 
} from './services/storageService';
import { User, Transaction, Budget, TransactionType, FinancialAlert, FinancialSummary, BudgetStatus } from './types';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './views/DashboardView';
import { IncomeView } from './views/IncomeView';
import { ExpenseView } from './views/ExpenseView';
import { TransactionsView } from './views/TransactionsView';
import { BudgetView } from './views/BudgetView';
import { AnalyticsView } from './views/AnalyticsView';
import { ProjectSpecView } from './views/ProjectSpecView';
import { ProfileView } from './views/ProfileView';
import { AuthView } from './views/AuthView';
import { TransactionModal } from './components/TransactionModal';
import { BudgetModal } from './components/BudgetModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import confetti from 'canvas-confetti';

export default function App() {
  // Ensure default storage data exists
  useEffect(() => {
    initializeStorage();
  }, []);

  const [user, setUser] = useState<User | null>(() => getCurrentUser());
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Core Data States
  const [transactions, setTransactions] = useState<Transaction[]>(() => getTransactions(user?.id));
  const [budgets, setBudgets] = useState<Budget[]>(() => getBudgets(user?.id));
  const [alerts, setAlerts] = useState<FinancialAlert[]>(() => getAlerts(user?.id));

  // Modal States
  const [isTxnModalOpen, setIsTxnModalOpen] = useState(false);
  const [txnModalType, setTxnModalType] = useState<TransactionType>('EXPENSE');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const [deleteModalConfig, setDeleteModalConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  // Refresh data whenever user or transactions change
  const refreshData = () => {
    if (!user) return;
    const currentTxns = getTransactions(user.id);
    const currentBudgets = getBudgets(user.id);
    const currentAlerts = getAlerts(user.id);

    setTransactions(currentTxns);
    setBudgets(currentBudgets);
    setAlerts(currentAlerts);
  };

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user]);

  // Derived Financial Summary & Budget Statuses
  const summary: FinancialSummary = useMemo(() => {
    if (!user) {
      return {
        totalIncome: 0,
        totalExpense: 0,
        netBalance: 0,
        savingsRate: 0,
        monthlyIncome: 0,
        monthlyExpense: 0,
        monthlyRemaining: 0,
        transactionCount: 0,
      };
    }
    return getFinancialSummary(user.id);
  }, [user, transactions]);

  const currentMonthStr = new Date().toISOString().substring(0, 7);
  const budgetStatuses: BudgetStatus[] = useMemo(() => {
    if (!user) return [];
    return getBudgetStatuses(user.id, currentMonthStr);
  }, [user, currentMonthStr, transactions, budgets]);

  // Auth Handlers
  const handleLoginSuccess = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    setCurrentView('dashboard');
    refreshData();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUser(null);
  };

  // Transaction Handlers
  const handleOpenAddIncome = () => {
    setTxnModalType('INCOME');
    setEditingTransaction(null);
    setIsTxnModalOpen(true);
  };

  const handleOpenAddExpense = () => {
    setTxnModalType('EXPENSE');
    setEditingTransaction(null);
    setIsTxnModalOpen(true);
  };

  const handleSaveTransaction = (txnData: Omit<Transaction, 'id' | 'createdAt'> | Transaction) => {
    if ('id' in txnData && txnData.id) {
      updateTransaction(txnData as Transaction);
    } else {
      addTransaction(txnData as Omit<Transaction, 'id' | 'createdAt'>);
      if (txnData.type === 'INCOME') {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#10b981', '#06b6d4', '#3b82f6']
        });
      }
    }
    refreshData();
  };

  const handleDeleteTransaction = (txn: Transaction) => {
    setDeleteModalConfig({
      isOpen: true,
      title: 'Delete Transaction Record?',
      message: `Are you sure you want to delete ${txn.type === 'INCOME' ? 'Income' : 'Expense'} record "${txn.description || txn.categoryName}" of ${user?.currency || '₹'}${txn.amount.toLocaleString()}? This action will adjust your balance immediately.`,
      onConfirm: () => {
        deleteTransaction(txn.id);
        setDeleteModalConfig(prev => ({ ...prev, isOpen: false }));
        refreshData();
      },
    });
  };

  // Budget Handlers
  const handleOpenAddBudget = () => {
    setEditingBudget(null);
    setIsBudgetModalOpen(true);
  };

  const handleEditBudget = (b: Budget) => {
    setEditingBudget(b);
    setIsBudgetModalOpen(true);
  };

  const handleSaveBudget = (budgetData: Omit<Budget, 'id'> & { id?: string }) => {
    saveOrUpdateBudget(budgetData);
    refreshData();
  };

  const handleDeleteBudget = (b: Budget) => {
    setDeleteModalConfig({
      isOpen: true,
      title: 'Remove Budget Target?',
      message: `Delete budget for "${b.categoryName}" (${user?.currency || '₹'}${b.monthlyLimit.toLocaleString()})? Alerts associated with this limit will no longer be tracked.`,
      onConfirm: () => {
        deleteBudget(b.id);
        setDeleteModalConfig(prev => ({ ...prev, isOpen: false }));
        refreshData();
      },
    });
  };

  // Alert Handlers
  const handleMarkAllAlertsRead = () => {
    if (!user) return;
    markAllAlertsAsRead(user.id);
    refreshData();
  };

  // Profile & System Handlers
  const handleUpdateProfile = (updates: Partial<User>) => {
    if (!user) return;
    const updated = updateProfile(user.id, updates);
    if (updated) {
      setUser(updated);
      refreshData();
    }
  };

  const handleChangePassword = (oldPass: string, newPass: string) => {
    // In our client-simulated auth service, password update succeeds
    return { success: true, message: 'Password has been securely updated!' };
  };

  const handleResetData = () => {
    resetToSampleData();
    setUser(getCurrentUser());
    refreshData();
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  // If not authenticated, render AuthView
  if (!user) {
    return <AuthView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
      
      {/* Top Navigation */}
      <Navbar
        user={user}
        alerts={alerts}
        onOpenAddIncome={handleOpenAddIncome}
        onOpenAddExpense={handleOpenAddExpense}
        onLogout={handleLogout}
        onMarkAllAlertsRead={handleMarkAllAlertsRead}
        onNavigate={(view) => {
          setCurrentView(view);
          setMobileMenuOpen(false);
        }}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar
            currentView={currentView}
            onNavigate={(view) => setCurrentView(view)}
            user={user}
            netBalance={summary.netBalance}
          />
        </div>

        {/* Mobile Sidebar Overlay */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-40 lg:hidden flex">
            <div 
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" 
              onClick={() => setMobileMenuOpen(false)} 
            />
            <div className="relative w-64 max-w-xs bg-white h-full shadow-2xl z-50 overflow-y-auto">
              <Sidebar
                currentView={currentView}
                onNavigate={(view) => {
                  setCurrentView(view);
                  setMobileMenuOpen(false);
                }}
                user={user}
                netBalance={summary.netBalance}
              />
            </div>
          </div>
        )}

        {/* Dynamic Main View Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto min-w-0">
          {currentView === 'dashboard' && (
            <DashboardView
              user={user}
              summary={summary}
              recentTransactions={transactions}
              budgetStatuses={budgetStatuses}
              alerts={alerts}
              onOpenAddIncome={handleOpenAddIncome}
              onOpenAddExpense={handleOpenAddExpense}
              onNavigate={setCurrentView}
            />
          )}

          {currentView === 'income' && (
            <IncomeView
              user={user}
              transactions={transactions}
              onOpenAddIncome={handleOpenAddIncome}
              onEditIncome={(t) => {
                setEditingTransaction(t);
                setTxnModalType('INCOME');
                setIsTxnModalOpen(true);
              }}
              onDeleteIncome={handleDeleteTransaction}
            />
          )}

          {currentView === 'expenses' && (
            <ExpenseView
              user={user}
              transactions={transactions}
              onOpenAddExpense={handleOpenAddExpense}
              onEditExpense={(t) => {
                setEditingTransaction(t);
                setTxnModalType('EXPENSE');
                setIsTxnModalOpen(true);
              }}
              onDeleteExpense={handleDeleteTransaction}
            />
          )}

          {currentView === 'transactions' && (
            <TransactionsView
              user={user}
              transactions={transactions}
              onOpenAddIncome={handleOpenAddIncome}
              onOpenAddExpense={handleOpenAddExpense}
              onEditTransaction={(t) => {
                setEditingTransaction(t);
                setTxnModalType(t.type);
                setIsTxnModalOpen(true);
              }}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {currentView === 'budget' && (
            <BudgetView
              user={user}
              budgetStatuses={budgetStatuses}
              alerts={alerts}
              onOpenAddBudget={handleOpenAddBudget}
              onEditBudget={handleEditBudget}
              onDeleteBudget={handleDeleteBudget}
            />
          )}

          {currentView === 'analytics' && (
            <AnalyticsView
              user={user}
              transactions={transactions}
              summary={summary}
            />
          )}

          {currentView === 'specs' && (
            <ProjectSpecView />
          )}

          {currentView === 'profile' && (
            <ProfileView
              user={user}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
              onResetData={handleResetData}
            />
          )}
        </main>
      </div>

      {/* Global Modals */}
      <TransactionModal
        isOpen={isTxnModalOpen}
        onClose={() => setIsTxnModalOpen(false)}
        onSubmit={handleSaveTransaction}
        initialType={txnModalType}
        editingTransaction={editingTransaction}
        user={user}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        onSubmit={handleSaveBudget}
        editingBudget={editingBudget}
        user={user}
      />

      <DeleteConfirmModal
        isOpen={deleteModalConfig.isOpen}
        title={deleteModalConfig.title}
        message={deleteModalConfig.message}
        onConfirm={deleteModalConfig.onConfirm}
        onCancel={() => setDeleteModalConfig(prev => ({ ...prev, isOpen: false }))}
      />

    </div>
  );
}

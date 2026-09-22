import { Category } from '../types';

export const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
  { id: 'cat-food', name: 'Food', type: 'EXPENSE', icon: 'Utensils', color: '#f97316' },
  { id: 'cat-travel', name: 'Travel', type: 'EXPENSE', icon: 'Plane', color: '#0ea5e9' },
  { id: 'cat-shopping', name: 'Shopping', type: 'EXPENSE', icon: 'ShoppingBag', color: '#ec4899' },
  { id: 'cat-bills', name: 'Bills', type: 'EXPENSE', icon: 'Receipt', color: '#8b5cf6' },
  { id: 'cat-education', name: 'Education', type: 'EXPENSE', icon: 'GraduationCap', color: '#3b82f6' },
  { id: 'cat-healthcare', name: 'Healthcare', type: 'EXPENSE', icon: 'HeartPulse', color: '#ef4444' },
  { id: 'cat-entertainment', name: 'Entertainment', type: 'EXPENSE', icon: 'Film', color: '#10b981' },
  { id: 'cat-other-exp', name: 'Other', type: 'EXPENSE', icon: 'MoreHorizontal', color: '#64748b' },
];

export const DEFAULT_INCOME_CATEGORIES: Category[] = [
  { id: 'cat-salary', name: 'Salary', type: 'INCOME', icon: 'Briefcase', color: '#10b981' },
  { id: 'cat-freelance', name: 'Freelance', type: 'INCOME', icon: 'Laptop', color: '#06b6d4' },
  { id: 'cat-investments', name: 'Investments', type: 'INCOME', icon: 'TrendingUp', color: '#8b5cf6' },
  { id: 'cat-business', name: 'Business', type: 'INCOME', icon: 'Building2', color: '#3b82f6' },
  { id: 'cat-rental', name: 'Rental Income', type: 'INCOME', icon: 'Home', color: '#f59e0b' },
  { id: 'cat-other-inc', name: 'Other', type: 'INCOME', icon: 'PlusCircle', color: '#64748b' },
];

export const ALL_CATEGORIES = [...DEFAULT_INCOME_CATEGORIES, ...DEFAULT_EXPENSE_CATEGORIES];

export const getCategoryById = (id: string): Category => {
  return ALL_CATEGORIES.find(c => c.id === id) || {
    id,
    name: id,
    type: 'EXPENSE',
    icon: 'Tag',
    color: '#64748b'
  };
};

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput } from 'react-native';
import { Plus, X, Check, Trash2, Edit, Home, CreditCard, Smartphone, TrendingUp, ShoppingCart, Utensils, Heart, Music, DollarSign, Wallet, Zap, Lightbulb, GraduationCap, Pill, Phone, Bus, Droplets, Fuel, PiggyBank, Briefcase, Target } from 'lucide-react-native';
import { useApp, THEME_CONFIG } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import { getTodayDate, getCurrentMonthYear, getMonthName, getDaysInMonth, createDateString, formatDateForDisplay, getCurrentDay, getCurrentDateTimeString } from '@/utilities/dateUtils';
import ExpensesPieChart from '@/components/ExpensesPieChart';
import { CalculatorKeypad } from '@/components/CalculatorKeypad';

// Account types - 5 account options
const ACCOUNT_TYPES = [
  { id: 'cash', label: 'Cash', icon: Wallet },
  { id: 'debit', label: 'Debit Card', icon: CreditCard },
  { id: 'credit', label: 'Credit Card', icon: CreditCard },
  { id: 'savings', label: 'Savings', icon: PiggyBank },
  { id: 'upi', label: 'UPI', icon: Smartphone },
];

// Category interface with icon mapping
interface Category {
  name: string;
  icon: any;
  color: string;
}

const BUDGET_CATEGORIES_WITH_ICONS: Record<string, Category> = {
  'Beauty': { name: 'Beauty', icon: Zap, color: '#FF8C42' },
  'Bills': { name: 'Bills', icon: Lightbulb, color: '#2563EB' },
  'Car': { name: 'Car', icon: Smartphone, color: '#9333EA' },
  'Clothing': { name: 'Clothing', icon: ShoppingCart, color: '#8B5CF6' },
  'Education': { name: 'Education', icon: GraduationCap, color: '#2563EB' },
  'Entertainment': { name: 'Entertainment', icon: Music, color: '#EC4899' },
  'Food': { name: 'Food', icon: Utensils, color: '#DC2626' },
  'Health': { name: 'Health', icon: Pill, color: '#EF4444' },
  'Home': { name: 'Home', icon: Home, color: '#F97316' },
  'Shopping': { name: 'Shopping', icon: ShoppingCart, color: '#22C55E' },
  'Sport': { name: 'Sport', icon: Heart, color: '#10B981' },
  'Telephone': { name: 'Telephone', icon: Phone, color: '#84CC16' },
  'Transportation': { name: 'Transportation', icon: Bus, color: '#2563EB' },
  'Milk': { name: 'Milk', icon: Droplets, color: '#10B981' },
  'Petrol': { name: 'Petrol', icon: Fuel, color: '#DC2626' },
  'Saving': { name: 'Saving', icon: PiggyBank, color: '#16A34A' },
};

const INCOME_CATEGORIES_WITH_ICONS: Record<string, Category> = {
  'Salary': { name: 'Salary', icon: TrendingUp, color: '#22C55E' },
  'Freelance': { name: 'Freelance', icon: DollarSign, color: '#3B82F6' },
  'Business': { name: 'Business', icon: Wallet, color: '#8B5CF6' },
  'Investment Returns': { name: 'Investment Returns', icon: TrendingUp, color: '#06B6D4' },
  'Gift': { name: 'Gift', icon: Plus, color: '#EC4899' },
  'Rent': { name: 'Rent', icon: Home, color: '#F59E0B' },
  'Other': { name: 'Other', icon: DollarSign, color: '#6B7280' },
};

export default function MoneyScreen() {
  const { 
    transactions, 
    addTransaction, 
    removeTransaction, 
    updateTransaction, 
    theme,
    budgets,
    addBudget,
    updateBudget,
    removeBudget,
    getBudgetsForCurrentMonth,
    getBudgetForCategory,
    getSpentForCategory,
    userProfile,
  } = useApp();
  
  const { showAlert, showSuccess, showError, showConfirm } = useAlert();
  
  const currentTheme = THEME_CONFIG[theme];
  
  // Get currency symbol from user profile, default to ₹
  const currencySymbol = userProfile?.currencySymbol || '₹';
  
  // Use device's current date/time for all operations
  const deviceDate = getTodayDate();
  const currentMonthYear = getCurrentMonthYear();
  const currentDay = getCurrentDay();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDayModal, setShowDayModal] = useState(false);
  const [showCustomCategoryModal, setShowCustomCategoryModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showSpendingTableModal, setShowSpendingTableModal] = useState(false);
  const [showCategoryDetailsModal, setShowCategoryDetailsModal] = useState(false);
  const [showAllTransactionsModal, setShowAllTransactionsModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [isCalculated, setIsCalculated] = useState(false);
  const [selectedType, setSelectedType] = useState<'income' | 'expense' | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<string>('cash');
  const [notes, setNotes] = useState('');
  const [editTx, setEditTx] = useState<any | null>(null);
  const [customCategories, setCustomCategories] = useState<Record<string, Category>>({});
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState('#FF6B6B');
  const [newCategoryIcon, setNewCategoryIcon] = useState('ShoppingCart');
  const [customCategoryError, setCustomCategoryError] = useState('');
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedChartCategory, setSelectedChartCategory] = useState<string | null>(null);
  
  // Budget related state
  const [budgetCategoryEdit, setBudgetCategoryEdit] = useState<string | null>(null);
  const [budgetLimitInput, setBudgetLimitInput] = useState('');
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);

  // Filter transactions from past 4 months for recent transactions display
  const getTransactionsFromPast4Months = () => {
    const today = new Date();
    const fourMonthsAgo = new Date(today.getFullYear(), today.getMonth() - 4, today.getDate());
    
    return transactions.filter(tx => {
      const txDate = new Date(tx.date);
      return txDate >= fourMonthsAgo && txDate <= today;
    });
  };

  const recentTransactions = getTransactionsFromPast4Months();

  // Calculate monthly income and expense data for past 12 months
  const getMonthlySpendingData = () => {
    const today = new Date();
    const months = [];
    const monthData = {
      income: {} as Record<string, number>,
      expense: {} as Record<string, number>,
    };

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];

    // Get data for past 12 months (including current month)
    for (let i = 11; i >= 0; i--) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth();
      const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;
      const monthName = monthNames[month];

      months.push({ 
        name: monthName.substring(0, 3), 
        fullName: monthName, 
        year, 
        month: month + 1,
        key: monthKey 
      });

      // Initialize with 0
      monthData.income[monthKey] = 0;
      monthData.expense[monthKey] = 0;
    }

    // Aggregate transactions by month
    transactions.forEach(tx => {
      const txDate = new Date(tx.date);
      const txYear = txDate.getFullYear();
      const txMonth = txDate.getMonth();
      const monthKey = `${txYear}-${String(txMonth + 1).padStart(2, '0')}`;

      // Only include data if it's within our 12-month window
      if (monthData.income.hasOwnProperty(monthKey)) {
        if (tx.type === 'income') {
          monthData.income[monthKey] += tx.amount;
        } else {
          monthData.expense[monthKey] += tx.amount;
        }
      }
    });

    return { months, monthData };
  };

  const { months: monthsList, monthData: monthlyData } = getMonthlySpendingData();

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  // Check if expression is a single numeric value (no operators)
  const isSingleValue = (expr: string): boolean => {
    const trimmed = expr.trim();
    // Match: single number with optional decimal (e.g., "10" or "10.5")
    return /^\d+(\.\d+)?$/.test(trimmed);
  };

  const appendToExpression = (value: string) => {
    setExpression(prev => prev + value);
    setIsCalculated(false);
  };

  const handleBackspace = () => {
    setExpression(prev => prev.slice(0, -1));
    setResult('');
    setIsCalculated(false);
  };

  const clearExpression = () => {
    setExpression('');
    setResult('');
    setIsCalculated(false);
  };

  const calculateResult = () => {
    try {
      let sanitized = expression.replace(/×/g, '*').replace(/÷/g, '/');
      
      // Remove trailing operators (e.g., "10+" becomes "10", "10+-" becomes "10")
      sanitized = sanitized.trim().replace(/[+\-*/]+$/, '');
      
      // If expression is empty after removing trailing operators
      if (!sanitized) {
        setResult('Error');
        setIsCalculated(false);
        return;
      }
      
      // If it's just a single number after cleanup, return it as-is
      if (/^\d+(\.\d+)?$/.test(sanitized)) {
        setResult(sanitized);
        setIsCalculated(true);
        return;
      }
      
      // Safe math expression parser - prevent eval() security vulnerability
      const tokens = sanitized.match(/\d+(\.\d+)?|[+\-*/()]/g);
      if (!tokens || tokens.length === 0) {
        setResult('Error');
        setIsCalculated(false);
        return;
      }
      
      // Verify tokens are safe (only numbers, operators, and parentheses)
      const isSafe = tokens.every(token => /^(\d+(\.\d+)?|[+\-*/()]|Infinity|NaN)$/.test(token));
      if (!isSafe) {
        setResult('Error');
        setIsCalculated(false);
        return;
      }
      
      // Use Function constructor as safer alternative to eval (still sandboxed)
      const calculated = new Function('return ' + sanitized)();
      
      // Check for infinity, NaN, or other invalid results
      if (!isFinite(calculated) || isNaN(calculated)) {
        setResult('Error');
        setIsCalculated(false);
        return;
      }
      
      // Additional check for division by zero or extreme values
      if (Math.abs(calculated) > 1e15) {
        setResult('Error');
        setIsCalculated(false);
        return;
      }
      
      setResult(calculated.toString());
      setIsCalculated(true);
    } catch (error) {
      console.error('Calculation error:', error);
      setResult('Error');
      setIsCalculated(false);
    }
  };

  const proceedToTypeSelection = () => {
    // No longer needed - everything is in one step
  };

  const selectType = (type: 'income' | 'expense') => {
    setSelectedType(type);
  };

  const selectCategory = (category: string) => {
    setSelectedCategory(category);
  };

  const addCustomCategory = () => {
    setCustomCategoryError('');
    
    if (!newCategoryName.trim()) {
      setCustomCategoryError('Category name is required');
      return;
    }

    if (newCategoryName.trim().length < 2) {
      setCustomCategoryError('Category name must be at least 2 characters');
      return;
    }

    // Check if category already exists
    if (customCategories[newCategoryName] || BUDGET_CATEGORIES_WITH_ICONS[newCategoryName] || INCOME_CATEGORIES_WITH_ICONS[newCategoryName]) {
      setCustomCategoryError('This category already exists');
      return;
    }

    // Icon mapping for custom categories
    const iconMap: Record<string, any> = {
      'ShoppingCart': ShoppingCart,
      'Home': Home,
      'Heart': Heart,
      'Music': Music,
      'Zap': Zap,
      'Lightbulb': Lightbulb,
      'GraduationCap': GraduationCap,
      'Pill': Pill,
      'Phone': Phone,
      'Bus': Bus,
      'Fuel': Fuel,
      'PiggyBank': PiggyBank,
      'Briefcase': Briefcase,
      'TrendingUp': TrendingUp,
      'DollarSign': DollarSign,
      'Wallet': Wallet,
      'Utensils': Utensils,
      'Droplets': Droplets,
      'CreditCard': CreditCard,
      'Smartphone': Smartphone,
      'Target': Target,
      'Edit': Edit,
      'Trash2': Trash2,
      'Plus': Plus,
    };

    const newCategory: Category = {
      name: newCategoryName.trim(),
      icon: iconMap[newCategoryIcon] || ShoppingCart,
      color: newCategoryColor,
    };

    setCustomCategories(prev => ({
      ...prev,
      [newCategoryName.trim()]: newCategory,
    }));

    setNewCategoryName('');
    setNewCategoryColor('#FF6B6B');
    setNewCategoryIcon('ShoppingCart');
    setCustomCategoryError('');
    setShowCustomCategoryModal(false);
    showSuccess('Success', `Custom category "${newCategoryName}" created!`);
  };

  const saveTransaction = () => {
    // Check if we have a single value or a calculated result
    const hasSingleValue = isSingleValue(expression);
    const hasCalculatedResult = isCalculated && result;
    
    // Check if result is an error from calculator
    if (result === 'Error') {
      showError('Invalid Input', 'Please enter a valid calculation.');
      return;
    }
    
    // If it's not a single value AND not calculated, check for incomplete expression
    if (!hasSingleValue && !hasCalculatedResult) {
      // If there's an expression with operators but not calculated, it's incomplete
      if (expression && !isSingleValue(expression)) {
        showError('Incomplete Expression', 'Please press = to complete the calculation.');
        return;
      }
      // No expression at all
      showError('Invalid Input', 'Please enter an amount.');
      return;
    }

    // Get the amount to save (either single value or calculated result)
    const amountToSave = hasSingleValue ? expression : result;
    const parseAmount = parseFloat(amountToSave);

    // Validate the amount is positive
    if (!amountToSave || isNaN(parseAmount) || parseAmount <= 0) {
      showError('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }

    if (!selectedType || !selectedCategory || !selectedAccount) {
      showError('Missing Fields', 'Please select type, account, and category to proceed.');
      return;
    }

    // Use device's current date: if selectedDay is set, use it with current month/year
    // Otherwise fallback to today's device date
    const transactionDate = selectedDay 
      ? createDateString(selectedDay, currentMonthYear.month, currentMonthYear.year)
      : deviceDate; // This ensures we always use the device's actual current date

    const payload = {
      id: editTx ? editTx.id : Date.now().toString(),
      amount: parseAmount,
      type: selectedType,
      category: selectedCategory,
      account: selectedAccount,
      date: transactionDate,
      notes: notes || undefined,
    };

    if (editTx) {
      updateTransaction(payload as any);
    } else {
      addTransaction(payload as any);
    }

    resetModal();
  };

  const resetModal = () => {
    setShowAddModal(false);
    setExpression('');
    setResult('');
    setIsCalculated(false);
    setSelectedType(null);
    setSelectedCategory(null);
    setSelectedAccount('cash');
    setNotes('');
    setEditTx(null);
  };

  const openDayModal = (day: number) => {
    setSelectedDay(day);
    setShowDayModal(true);
  };

  const openAddModalForDay = (day: number) => {
    setSelectedDay(day);
    setEditTx(null);
    setShowDayModal(false);
    setShowAddModal(true);
    setSelectedType('expense');
    setSelectedCategory(null);
    setResult('');
    setExpression('');
    setIsCalculated(false);
    setNotes('');
  };

  const getDayTransactions = (day: number) => {
    return transactions.filter(t => {
      const txDate = new Date(t.date);
      return txDate.getDate() === day;
    });
  };

  const handleRemoveTransaction = (transactionId: string) => {
    showConfirm(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      () => removeTransaction(transactionId)
    );
  };

  // Budget Management Functions
  const getExpensesByCategory = () => {
    const currentMonthExpenses = transactions.filter(t => {
      const txDate = new Date(t.date);
      return t.type === 'expense' && 
             txDate.getMonth() === currentMonthYear.month && 
             txDate.getFullYear() === currentMonthYear.year;
    });

    const categorySpending: Record<string, number> = {};
    currentMonthExpenses.forEach(tx => {
      categorySpending[tx.category] = (categorySpending[tx.category] || 0) + tx.amount;
    });

    return categorySpending;
  };

  const saveBudget = async () => {
    if (!budgetCategoryEdit || !budgetLimitInput || parseFloat(budgetLimitInput) <= 0) {
      showError('Error', 'Please enter a valid budget limit');
      return;
    }

    try {
      const budgetId = editingBudgetId || `budget_${Date.now()}`;
      // Don't store spent - calculate it dynamically from transactions
      const newBudget = {
        id: budgetId,
        category: budgetCategoryEdit,
        limit: parseFloat(budgetLimitInput),
        spent: 0, // Will be calculated dynamically
        month: currentMonthYear.month,
        year: currentMonthYear.year,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (editingBudgetId) {
        await updateBudget(newBudget);
      } else {
        await addBudget(newBudget);
      }

      setBudgetCategoryEdit(null);
      setBudgetLimitInput('');
      setEditingBudgetId(null);
      showSuccess('Success', 'Budget saved successfully');
    } catch (error) {
      showError('Error', 'Failed to save budget');
      console.error('Budget save error:', error);
    }
  };

  const handleEditBudget = (budget: any) => {
    setEditingBudgetId(budget.id);
    setBudgetCategoryEdit(budget.category);
    setBudgetLimitInput(budget.limit.toString());
  };

  const handleDeleteBudget = (budgetId: string) => {
    showConfirm(
      'Delete Budget',
      'Are you sure you want to delete this budget?',
      async () => {
        try {
          await removeBudget(budgetId);
          showSuccess('Success', 'Budget deleted');
        } catch (error) {
          showError('Error', 'Failed to delete budget');
        }
      }
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
      <View style={[styles.header, { backgroundColor: currentTheme.secondaryBackground }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.title, { color: currentTheme.text }]}>Money</Text>
          <View style={styles.headerButtonsGroup}>
            <TouchableOpacity 
              style={[styles.budgetButton, { backgroundColor: currentTheme.accent }]}
              onPress={() => setShowBudgetModal(true)}
            >
              <Target size={18} color="#FFFFFF" />
              <Text style={styles.budgetButtonText}>Budget</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.budgetButton, { backgroundColor: currentTheme.accent }]}
              onPress={() => setShowSpendingTableModal(true)}
            >
              <DollarSign size={18} color="#FFFFFF" />
              <Text style={styles.budgetButtonText}>Spending</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: currentTheme.card }]}>
        <View style={[styles.summaryRow, { borderBottomColor: currentTheme.border }]}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Income</Text>
            <Text style={[styles.summaryValue, styles.incomeText]}>{currencySymbol}{totalIncome}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Expense</Text>
            <Text style={[styles.summaryValue, styles.expenseText]}>{currencySymbol}{totalExpense}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: currentTheme.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryLabel, { color: currentTheme.secondaryText }]}>Balance</Text>
            <Text style={[styles.summaryValue, totalIncome - totalExpense >= 0 ? styles.incomeText : styles.expenseText]}>
              {currencySymbol}{totalIncome - totalExpense}
            </Text>
          </View>
        </View>
      </View>

      {/* Main Scrollable Content Area */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Calendar Section - Now Scrollable */}
        <View style={[styles.calendarSection, { backgroundColor: currentTheme.background }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>{getMonthName(currentMonthYear.month)} {currentMonthYear.year}</Text>
          <View style={[styles.calendarGrid, { backgroundColor: currentTheme.background }]}>
            {[...Array(getDaysInMonth(currentMonthYear.month, currentMonthYear.year))].map((_, i) => {
              const day = i + 1;
              const dateStr = createDateString(day, currentMonthYear.month, currentMonthYear.year);
              const dayTransactions = transactions.filter(t => t.date === dateStr);
              const dayIncome = dayTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
              const dayExpense = dayTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
              const isCurrentDay = day === currentDay; // Highlight today
              
              return (
                <TouchableOpacity
                  key={i}
                  style={[
                    styles.calendarDay,
                    { backgroundColor: currentTheme.card, borderColor: currentTheme.border },
                    isCurrentDay && [styles.calendarDayToday, { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' }]
                  ]}
                  onPress={() => openDayModal(day)}
                  onLongPress={() => openAddModalForDay(day)}
                >
                  <Text style={[styles.calendarDate, { color: isCurrentDay ? '#FFFFFF' : currentTheme.text }]}>{day}</Text>
                  {dayIncome > 0 && (
                    <Text style={[styles.calendarIncome, { color: '#10B981' }]} numberOfLines={1}>+{dayIncome}</Text>
                  )}
                  {dayExpense > 0 && (
                    <Text style={[styles.calendarExpense, { color: '#EF4444' }]} numberOfLines={1}>-{dayExpense}</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        {/* Expense Breakdown Pie Chart - ALWAYS RENDER */}
        <View style={[styles.chartSectionWrapper, { backgroundColor: currentTheme.background, paddingHorizontal: 16, paddingTop: 16 }]}>
          {(() => {
            const expensesByCategory = getExpensesByCategory();
            const totalExpenseAmount = Object.values(expensesByCategory).reduce((sum, v) => sum + v, 0);
            
            if (totalExpenseAmount === 0) {
              return (
                <View style={[styles.emptyChartCard, { backgroundColor: currentTheme.card }]}>
                  <Text style={[styles.emptyChartText, { color: currentTheme.secondaryText }]}>
                    No expenses this month yet
                  </Text>
                </View>
              );
            }

            const pieData = Object.entries(expensesByCategory).map(([category, amount]) => {
              const categoryInfo = BUDGET_CATEGORIES_WITH_ICONS[category] || { name: category, color: '#6B7280' };
              return {
                label: category,
                value: amount,
                color: categoryInfo.color,
                percentage: (amount / totalExpenseAmount) * 100,
              };
            }).sort((a, b) => b.value - a.value);

            return (
              <ExpensesPieChart 
                data={pieData} 
                theme={currentTheme}
                title={`Expense Breakdown - ${currencySymbol}${totalExpenseAmount.toFixed(0)}`}
                currencySymbol={currencySymbol}
                onCategoryPress={(category) => {
                  setSelectedChartCategory(category);
                  setShowCategoryDetailsModal(true);
                }}
              />
            );
          })()}
        </View>

        {/* Recent Transactions Section */}
        <View style={[styles.recentTransactionsSection, { paddingHorizontal: 16, marginTop: 16, marginBottom: 16 }]}>
          <View style={[styles.sectionHeaderRow, { justifyContent: 'space-between', alignItems: 'center' }]}>
            <Text style={[styles.sectionTitle, { color: currentTheme.text }]}>Recent Transactions (Past 4 Months)</Text>
            {recentTransactions.length > 0 && (
              <TouchableOpacity 
                style={[styles.viewAllButton, { backgroundColor: currentTheme.accent }]}
                onPress={() => setShowAllTransactionsModal(true)}
              >
                <Text style={[styles.viewAllButtonText]}>View All</Text>
              </TouchableOpacity>
            )}
          </View>
          {recentTransactions.slice(0, 5).map(transaction => (
            <TouchableOpacity
              key={transaction.id}
              style={[styles.recentTransactionCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
              activeOpacity={0.8}
              onPress={() => {
                setEditTx(transaction);
                setShowAddModal(true);
                setSelectedType(transaction.type);
                setSelectedCategory(transaction.category);
                setResult(transaction.amount.toString());
                setIsCalculated(true);
                setNotes(transaction.notes || '');
              }}
              onLongPress={() => handleRemoveTransaction(transaction.id)}
            >
              <View style={styles.recentTransactionLeft}>
                <Text style={[styles.recentTransactionCategory, { color: currentTheme.text }]}>{transaction.category}</Text>
                <Text style={[styles.recentTransactionDate, { color: currentTheme.secondaryText }]}>{new Date(transaction.date).toLocaleDateString('en-IN')}</Text>
                {transaction.notes && (
                  <Text style={[styles.recentTransactionNotes, { color: currentTheme.secondaryText }]} numberOfLines={1}>{transaction.notes}</Text>
                )}
              </View>
              <View style={styles.recentTransactionRight}>
                <Text style={[
                  styles.recentTransactionAmount,
                  transaction.type === 'income' ? styles.incomeText : styles.expenseText
                ]}>
                  {transaction.type === 'income' ? '+' : '-'}{currencySymbol}{transaction.amount}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
          {recentTransactions.length === 0 && (
            <Text style={[styles.emptyTransactionsText, { color: currentTheme.secondaryText }]}>
              No recent transactions in the past 4 months
            </Text>
          )}
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: currentTheme.accent }]}
        onPress={() => {
          // FAB opens with current device date - automatically uses today's date from device
          setSelectedDay(currentDay);
          setShowAddModal(true);
          setExpression('');
          setResult('');
          setIsCalculated(false);
          setSelectedType('expense');
          setSelectedCategory(null);
          setNotes('');
          setEditTx(null);
        }}
      >
        <Plus size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={resetModal}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            {/* Top Action Bar - CANCEL/SAVE Always Visible */}
            <View style={[styles.mainTopActionBar, { backgroundColor: currentTheme.secondaryBackground, borderBottomColor: currentTheme.border }]}>
              <TouchableOpacity onPress={resetModal}>
                <Text style={[styles.actionButtonText, { color: currentTheme.accent }]}>✕ CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveTransaction}>
                <Text style={[styles.actionButtonText, { color: currentTheme.accent }]}>✓ SAVE</Text>
              </TouchableOpacity>
            </View>

            {/* Type Selection Tabs - Always Visible */}
            <View style={[styles.typeTabsContainer]}>
              <TouchableOpacity
                style={[
                  styles.typeTab,
                  { backgroundColor: selectedType === 'income' ? currentTheme.accent : 'transparent', borderBottomColor: selectedType === 'income' ? currentTheme.accent : currentTheme.border }
                ]}
                onPress={() => setSelectedType('income')}
              >
                <Text style={[styles.typeTabText, { color: selectedType === 'income' ? '#FFFFFF' : currentTheme.text }]}>INCOME</Text>
              </TouchableOpacity>
              <View style={{ width: 1, backgroundColor: currentTheme.border }} />
              <TouchableOpacity
                style={[
                  styles.typeTab,
                  { backgroundColor: selectedType === 'expense' ? currentTheme.accent : 'transparent', borderBottomColor: selectedType === 'expense' ? currentTheme.accent : currentTheme.border }
                ]}
                onPress={() => setSelectedType('expense')}
              >
                <Text style={[styles.typeTabText, { color: selectedType === 'expense' ? '#FFFFFF' : currentTheme.text }]}>EXPENSE</Text>
              </TouchableOpacity>

            </View>

            {/* Account & Category Buttons - Always Visible */}
            <View style={[styles.fixedBottomSection, { borderTopColor: currentTheme.border }]}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity
                  style={[styles.accountCategoryButton, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, flex: 1, flexDirection: 'row', paddingHorizontal: 10 }]}
                  onPress={() => setShowAccountModal(true)}
                >
                  <View style={[styles.smallIconBox, { backgroundColor: currentTheme.accent + '20' }]}>
                    <Wallet size={16} color={currentTheme.accent} />
                  </View>
                  <Text style={[styles.accountCategoryButtonText, { color: currentTheme.text }]}>
                    {ACCOUNT_TYPES.find(a => a.id === selectedAccount)?.label || 'Account'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.accountCategoryButton, { backgroundColor: currentTheme.card, borderColor: currentTheme.border, flex: 1, flexDirection: 'row', paddingHorizontal: 10 }]}
                  onPress={() => setShowCategoryModal(true)}
                >
                  <View style={[styles.smallIconBox, { backgroundColor: currentTheme.accent + '20' }]}>
                    <ShoppingCart size={16} color={currentTheme.accent} />
                  </View>
                  <Text style={[styles.accountCategoryButtonText, { color: currentTheme.text }]}>
                    {selectedCategory || 'Category'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Notes Field - Always Visible */}
              <View style={{ marginTop: 12 }}>
                <TextInput
                  style={[styles.notesInput, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                  placeholder="Add notes..."
                  placeholderTextColor={currentTheme.secondaryText}
                  value={notes}
                  onChangeText={setNotes}
                  multiline
                  numberOfLines={2}
                />
              </View>
            </View>

            <ScrollView style={styles.oneStepContent} showsVerticalScrollIndicator={false}>
              <View style={[styles.calculatorDisplay, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}>
                <Text style={[styles.expressionText, { color: currentTheme.text }]}>{expression || '0'}</Text>
                <View style={styles.resultRow}>
                  <Text style={[styles.resultText, { color: currentTheme.accent }]}>{isCalculated ? `= ${currencySymbol}${result}` : (result ? `?` : ' ')}</Text>
                  <TouchableOpacity style={[styles.equalsButtonSmall, { backgroundColor: currentTheme.accent }]} onPress={calculateResult}>
                    <Text style={[styles.equalsButtonSmallText, { color: '#FFFFFF' }]}>=</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Calculator Keypad - Optimized Component */}
              <CalculatorKeypad
                onNumberPress={appendToExpression}
                onOperatorPress={appendToExpression}
                onBackspace={handleBackspace}
                currentTheme={currentTheme}
                styles={styles}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Account Selection Modal */}
      <Modal
        visible={showAccountModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAccountModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.selectModalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            {/* Top Cancel/Save Bar */}
            <View style={[styles.topActionBar, { backgroundColor: currentTheme.secondaryBackground, borderBottomColor: currentTheme.border }]}>
              <TouchableOpacity onPress={() => setShowAccountModal(false)}>
                <Text style={[styles.actionButtonText, { color: currentTheme.accent }]}>✕ CANCEL</Text>
              </TouchableOpacity>
              <Text style={[styles.selectModalTitle, { color: currentTheme.text }]}>Select Account</Text>
              <TouchableOpacity onPress={() => setShowAccountModal(false)}>
                <Text style={[styles.actionButtonText, { color: currentTheme.accent }]}>✓ SAVE</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.gridContainer} showsVerticalScrollIndicator={false}>
              <View style={styles.threeColumnGrid}>
                {ACCOUNT_TYPES.map((account) => {
                  const IconComponent = account.icon;
                  return (
                    <TouchableOpacity
                      key={account.id}
                      style={[styles.gridCell, { backgroundColor: selectedAccount === account.id ? currentTheme.accent + '20' : currentTheme.card, borderColor: selectedAccount === account.id ? currentTheme.accent : currentTheme.border }]}
                      onPress={() => {
                        setSelectedAccount(account.id);
                        setShowAccountModal(false);
                      }}
                    >
                      <View style={[styles.gridIconSmall, { backgroundColor: currentTheme.accent }]}>
                        <IconComponent size={28} color="#FFFFFF" />
                      </View>
                      <Text style={[styles.gridCellLabel, { color: currentTheme.text }]}>{account.label}</Text>
                      {selectedAccount === account.id && (
                        <Check size={18} color={currentTheme.accent} style={{ position: 'absolute', top: 4, right: 4 }} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Category Selection Modal */}
      <Modal
        visible={showCategoryModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.selectModalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            {/* Top Cancel/Save Bar */}
            <View style={[styles.topActionBar, { backgroundColor: currentTheme.secondaryBackground, borderBottomColor: currentTheme.border }]}>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Text style={[styles.actionButtonText, { color: currentTheme.accent }]}>✕ CANCEL</Text>
              </TouchableOpacity>
              <Text style={[styles.selectModalTitle, { color: currentTheme.text }]}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
                <Text style={[styles.actionButtonText, { color: currentTheme.accent }]}>✓ SAVE</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.gridContainer} showsVerticalScrollIndicator={false}>
              <View style={styles.threeColumnGrid}>
                {(() => {
                  const categories = selectedType === 'income' ? INCOME_CATEGORIES_WITH_ICONS : BUDGET_CATEGORIES_WITH_ICONS;
                  const allCategories = { ...categories, ...customCategories };
                  
                  return Object.entries(allCategories).map(([key, category]) => {
                    const IconComponent = category.icon;
                    return (
                      <TouchableOpacity
                        key={key}
                        style={[styles.gridCell, { backgroundColor: selectedCategory === key ? currentTheme.accent + '20' : currentTheme.card, borderColor: selectedCategory === key ? currentTheme.accent : currentTheme.border }]}
                        onPress={() => {
                          selectCategory(key);
                          setShowCategoryModal(false);
                        }}
                      >
                        <View style={[styles.gridIconSmall, { backgroundColor: category.color }]}>
                          <IconComponent size={28} color="#FFFFFF" />
                        </View>
                        <Text style={[styles.gridCellLabel, { color: currentTheme.text }]}>{category.name}</Text>
                        {selectedCategory === key && (
                          <Check size={18} color={currentTheme.accent} style={{ position: 'absolute', top: 4, right: 4 }} />
                        )}
                      </TouchableOpacity>
                    );
                  });
                })()}
              </View>
              
              {/* Add Custom Category Button */}
              <View style={styles.customCategoryRow}>
                <TouchableOpacity
                  style={[styles.gridCell, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                  onPress={() => {
                    setShowCategoryModal(false);
                    setShowCustomCategoryModal(true);
                  }}
                >
                  <View style={[styles.gridIconSmall, { backgroundColor: currentTheme.accent }]}>
                    <Plus size={28} color="#FFFFFF" />
                  </View>
                  <Text style={[styles.gridCellLabel, { color: currentTheme.text }]}>Add</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Custom Category Modal - Advanced */}
      <Modal
        visible={showCustomCategoryModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCustomCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>Create Custom Category</Text>
              <TouchableOpacity onPress={() => {
                setShowCustomCategoryModal(false);
                setNewCategoryName('');
                setNewCategoryColor('#FF6B6B');
                setNewCategoryIcon('ShoppingCart');
                setCustomCategoryError('');
              }}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.customCategoryScroll} showsVerticalScrollIndicator={false}>
              <View style={{ paddingHorizontal: 20, paddingVertical: 12 }}>
                
                {/* Live Preview Section */}
                <View style={[styles.previewSection, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                  <Text style={[styles.previewLabel, { color: currentTheme.secondaryText }]}>Preview</Text>
                  <View style={[styles.previewCard, { borderColor: newCategoryColor }]}>
                    <View style={[styles.previewIcon, { backgroundColor: newCategoryColor }]}>
                      {React.createElement(newCategoryIcon === 'ShoppingCart' ? ShoppingCart : 
                                          newCategoryIcon === 'Home' ? Home :
                                          newCategoryIcon === 'Heart' ? Heart :
                                          newCategoryIcon === 'Music' ? Music :
                                          newCategoryIcon === 'Zap' ? Zap :
                                          newCategoryIcon === 'Lightbulb' ? Lightbulb :
                                          newCategoryIcon === 'GraduationCap' ? GraduationCap :
                                          newCategoryIcon === 'Pill' ? Pill :
                                          newCategoryIcon === 'Phone' ? Phone :
                                          newCategoryIcon === 'Bus' ? Bus :
                                          newCategoryIcon === 'Fuel' ? Fuel :
                                          newCategoryIcon === 'PiggyBank' ? PiggyBank :
                                          newCategoryIcon === 'Briefcase' ? Briefcase :
                                          newCategoryIcon === 'TrendingUp' ? TrendingUp :
                                          newCategoryIcon === 'DollarSign' ? DollarSign :
                                          newCategoryIcon === 'Wallet' ? Wallet :
                                          newCategoryIcon === 'Utensils' ? Utensils :
                                          newCategoryIcon === 'Droplets' ? Droplets :
                                          newCategoryIcon === 'CreditCard' ? CreditCard :
                                          newCategoryIcon === 'Smartphone' ? Smartphone :
                                          newCategoryIcon === 'Target' ? Target :
                                          newCategoryIcon === 'Edit' ? Edit :
                                          newCategoryIcon === 'Trash2' ? Trash2 :
                                          newCategoryIcon === 'Plus' ? Plus :
                                          ShoppingCart, {
                        size: 32,
                        color: '#FFFFFF',
                      })}
                    </View>
                    <View style={styles.previewContent}>
                      <Text style={[styles.previewName, { color: currentTheme.text }]}>
                        {newCategoryName.trim() || 'Category Name'}
                      </Text>
                      <Text style={[styles.previewColor, { color: currentTheme.secondaryText }]}>
                        {newCategoryColor}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Category Name Section */}
                <View style={{ marginTop: 16 }}>
                  <Text style={[styles.sectionLabel, { color: currentTheme.text }]}>Category Name</Text>
                  <TextInput
                    style={[styles.advancedInput, { 
                      backgroundColor: currentTheme.tertiaryBackground, 
                      color: currentTheme.text, 
                      borderColor: customCategoryError ? '#EF4444' : currentTheme.border 
                    }]}
                    placeholder="e.g., Gym, Pets, Subscription"
                    placeholderTextColor={currentTheme.secondaryText}
                    value={newCategoryName}
                    onChangeText={(text) => {
                      setNewCategoryName(text);
                      if (customCategoryError) setCustomCategoryError('');
                    }}
                    maxLength={25}
                  />
                  {customCategoryError && (
                    <Text style={[styles.errorText]}>
                      {customCategoryError}
                    </Text>
                  )}
                  <Text style={[styles.charCount, { color: currentTheme.secondaryText }]}>
                    {newCategoryName.length}/25 characters
                  </Text>
                </View>

                {/* Icon Selection Section */}
                <View style={{ marginTop: 20 }}>
                  <Text style={[styles.sectionLabel, { color: currentTheme.text }]}>Select Icon</Text>
                  <View style={styles.iconGrid}>
                    {['ShoppingCart', 'Home', 'Heart', 'Music', 'Zap', 'Lightbulb', 'GraduationCap', 'Pill', 
                      'Phone', 'Bus', 'Fuel', 'PiggyBank', 'Briefcase', 'TrendingUp', 'DollarSign', 'Wallet',
                      'Utensils', 'Droplets', 'CreditCard', 'Smartphone', 'Target', 'Edit', 'Trash2', 'Plus'].map((icon) => (
                      <TouchableOpacity
                        key={icon}
                        style={[
                          styles.iconOption,
                          { 
                            backgroundColor: newCategoryIcon === icon ? currentTheme.accent + '20' : currentTheme.card,
                            borderColor: newCategoryIcon === icon ? currentTheme.accent : currentTheme.border,
                          }
                        ]}
                        onPress={() => setNewCategoryIcon(icon)}
                      >
                        {React.createElement(icon === 'ShoppingCart' ? ShoppingCart : 
                                            icon === 'Home' ? Home :
                                            icon === 'Heart' ? Heart :
                                            icon === 'Music' ? Music :
                                            icon === 'Zap' ? Zap :
                                            icon === 'Lightbulb' ? Lightbulb :
                                            icon === 'GraduationCap' ? GraduationCap :
                                            icon === 'Pill' ? Pill :
                                            icon === 'Phone' ? Phone :
                                            icon === 'Bus' ? Bus :
                                            icon === 'Fuel' ? Fuel :
                                            icon === 'PiggyBank' ? PiggyBank :
                                            icon === 'Briefcase' ? Briefcase :
                                            icon === 'TrendingUp' ? TrendingUp :
                                            icon === 'DollarSign' ? DollarSign :
                                            icon === 'Wallet' ? Wallet :
                                            icon === 'Utensils' ? Utensils :
                                            icon === 'Droplets' ? Droplets :
                                            icon === 'CreditCard' ? CreditCard :
                                            icon === 'Smartphone' ? Smartphone :
                                            icon === 'Target' ? Target :
                                            icon === 'Edit' ? Edit :
                                            icon === 'Trash2' ? Trash2 :
                                            icon === 'Plus' ? Plus :
                                            ShoppingCart, {
                          size: 24,
                          color: currentTheme.text,
                        })}
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Color Selection Section */}
                <View style={{ marginTop: 20 }}>
                  <Text style={[styles.sectionLabel, { color: currentTheme.text }]}>Select Color</Text>
                  <View style={styles.advancedColorGrid}>
                    {[
                      { name: 'Red', color: '#FF6B6B' },
                      { name: 'Orange', color: '#FFA07A' },
                      { name: 'Yellow', color: '#FFD93D' },
                      { name: 'Green', color: '#6BCB77' },
                      { name: 'Cyan', color: '#4ECDC4' },
                      { name: 'Blue', color: '#45B7D1' },
                      { name: 'Purple', color: '#BB8FCE' },
                      { name: 'Pink', color: '#FF85B3' },
                      { name: 'Mint', color: '#98D8C8' },
                      { name: 'Gold', color: '#F7DC6F' },
                      { name: 'Indigo', color: '#6366F1' },
                      { name: 'Teal', color: '#14B8A6' },
                    ].map((item) => (
                      <TouchableOpacity
                        key={item.color}
                        onPress={() => setNewCategoryColor(item.color)}
                        style={[
                          styles.advancedColorOption,
                          { backgroundColor: item.color }
                        ]}
                      >
                        {newCategoryColor === item.color && (
                          <View style={styles.colorCheckmark}>
                            <Check size={18} color="#FFFFFF" strokeWidth={3} />
                          </View>
                        )}
                        <Text style={styles.colorLabel}>{item.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Create Button */}
                <TouchableOpacity
                  style={[styles.createCategoryButton, { 
                    backgroundColor: currentTheme.accent,
                    opacity: newCategoryName.trim().length >= 2 ? 1 : 0.6
                  }]}
                  onPress={addCustomCategory}
                  disabled={newCategoryName.trim().length < 2}
                >
                  <Text style={styles.createCategoryButtonText}>Create Category</Text>
                </TouchableOpacity>

                <View style={{ height: 20 }} />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showDayModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowDayModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                {selectedDay && formatDateForDisplay(createDateString(selectedDay, currentMonthYear.month, currentMonthYear.year))}
              </Text>
              <View style={styles.modalHeaderButtons}>
                <TouchableOpacity 
                  style={[styles.editButton, { backgroundColor: currentTheme.accent + '20' }]}
                  onPress={() => {
                    setEditTx(null);
                    setShowDayModal(false);
                    setShowAddModal(true);
                    setSelectedType(null);
                    setSelectedCategory(null);
                    setResult('');
                    setExpression('');
                    setIsCalculated(false);
                    setNotes('');
                  }}
                >
                  <Plus size={20} color={currentTheme.accent} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setShowDayModal(false)}>
                  <X size={24} color={currentTheme.secondaryText} />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView style={styles.dayTransactionsList}>
              {selectedDay && transactions.filter(t => {
                const dateStr = createDateString(selectedDay, currentMonthYear.month, currentMonthYear.year);
                return t.date === dateStr;
              }).map(transaction => (
                <TouchableOpacity
                  key={transaction.id}
                  style={[styles.dayTransactionCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                  activeOpacity={0.8}
                  onPress={() => {
                    // open edit flow
                    setEditTx(transaction);
                    setShowDayModal(false);
                    setShowAddModal(true);
                    setSelectedType(transaction.type);
                    setSelectedCategory(transaction.category);
                    setResult(transaction.amount.toString());
                    setIsCalculated(true);
                    setNotes(transaction.notes || '');
                  }}
                  onLongPress={() => {
                    handleRemoveTransaction(transaction.id);
                    if (getDayTransactions(selectedDay).length === 1) {
                      setShowDayModal(false);
                    }
                  }}
                >
                  <View style={styles.dayTransactionLeft}>
                    <Text style={[styles.dayTransactionCategory, { color: currentTheme.text }]}>{transaction.category}</Text>
                    {transaction.notes && (
                      <Text style={[styles.dayTransactionNotes, { color: currentTheme.secondaryText }]}>{transaction.notes}</Text>
                    )}
                  </View>
                  <View style={styles.dayTransactionRight}>
                    <Text style={[
                      styles.dayTransactionAmount,
                      transaction.type === 'income' ? styles.incomeText : styles.expenseText
                    ]}>
                      {transaction.type === 'income' ? '+' : '-'}{currencySymbol}{transaction.amount}
                    </Text>
                    <View style={styles.transactionActions}>
                      <TouchableOpacity
                        style={[styles.editIconButton, { backgroundColor: currentTheme.accent + '20' }]}
                        onPress={() => {
                          setEditTx(transaction);
                          setShowDayModal(false);
                          setShowAddModal(true);
                          setSelectedType(transaction.type);
                          setSelectedCategory(transaction.category);
                          setResult(transaction.amount.toString());
                          setIsCalculated(true);
                          setNotes(transaction.notes || '');
                        }}
                      >
                        <Edit size={14} color={currentTheme.accent} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.deleteButtonSmall}
                        onPress={() => {
                          handleRemoveTransaction(transaction.id);
                          if (getDayTransactions(selectedDay).length === 1) {
                            setShowDayModal(false);
                          }
                        }}
                      >
                        <Trash2 size={14} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
              {selectedDay && getDayTransactions(selectedDay).length === 0 && (
                <Text style={[styles.emptyDayText, { color: currentTheme.secondaryText }]}>No transactions on this day</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Budget Management Modal */}
      <Modal
        visible={showBudgetModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowBudgetModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.budgetModalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            {/* Header */}
            <View style={[styles.budgetModalHeader, { backgroundColor: currentTheme.secondaryBackground, borderBottomColor: currentTheme.border }]}>
              <Text style={[styles.budgetModalTitle, { color: currentTheme.text }]}>
                Budget - {getMonthName(currentMonthYear.month)} {currentMonthYear.year}
              </Text>
              <TouchableOpacity onPress={() => setShowBudgetModal(false)}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.budgetScrollView} showsVerticalScrollIndicator={false}>
              {/* Add New Budget Section */}
              {!budgetCategoryEdit ? (
                <View style={[styles.addBudgetSection, { backgroundColor: currentTheme.card }]}>
                  <Text style={[styles.addBudgetTitle, { color: currentTheme.text }]}>Add New Budget</Text>
                  <Text style={[styles.addBudgetSubtitle, { color: currentTheme.secondaryText }]}>Step 1: Choose a category</Text>
                  
                  <TouchableOpacity
                    style={[styles.categorySelectButton, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}
                    onPress={() => setBudgetCategoryEdit('select')}
                  >
                    <Text style={[styles.categorySelectText, { color: currentTheme.text }]}>
                      Select Category
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : budgetCategoryEdit === 'select' ? (
                <View style={[styles.categoryGridSection, { backgroundColor: currentTheme.card }]}>
                  <View style={styles.categoryGrid}>
                    {Object.entries(BUDGET_CATEGORIES_WITH_ICONS).map(([key, category]) => (
                      <TouchableOpacity
                        key={key}
                        style={[styles.categoryGridItem, { backgroundColor: currentTheme.tertiaryBackground, borderColor: currentTheme.border }]}
                        onPress={() => setBudgetCategoryEdit(key)}
                      >
                        {React.createElement(category.icon, {
                          size: 24,
                          color: category.color,
                        })}
                        <Text style={[styles.categoryGridItemText, { color: currentTheme.text }]}>{category.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    style={[styles.budgetCancelBtn, { backgroundColor: currentTheme.border, marginTop: 12 }]}
                    onPress={() => {
                      setBudgetCategoryEdit(null);
                      setBudgetLimitInput('');
                      setEditingBudgetId(null);
                    }}
                  >
                    <Text style={[styles.budgetCancelBtnText, { color: currentTheme.text }]}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={[styles.addBudgetSection, { backgroundColor: currentTheme.card }]}>
                  <Text style={[styles.addBudgetTitle, { color: currentTheme.text }]}>Set Budget Limit</Text>
                  <Text style={[styles.selectedCategoryLabel, { color: currentTheme.secondaryText }]}>
                    Category: <Text style={{ color: currentTheme.text, fontWeight: '600' }}>{BUDGET_CATEGORIES_WITH_ICONS[budgetCategoryEdit]?.name || budgetCategoryEdit}</Text>
                  </Text>
                  <Text style={[styles.addBudgetSubtitle, { color: currentTheme.secondaryText }]}>Step 2: Enter your budget limit</Text>
                  
                  <Text style={[styles.budgetInputLabel, { color: currentTheme.text }]}>Monthly Budget Limit ({currencySymbol})</Text>
                  <TextInput
                    style={[styles.budgetInput, { backgroundColor: currentTheme.tertiaryBackground, color: currentTheme.text, borderColor: currentTheme.border }]}
                    placeholder="e.g., 5000"
                    placeholderTextColor={currentTheme.secondaryText}
                    value={budgetLimitInput}
                    onChangeText={setBudgetLimitInput}
                    keyboardType="decimal-pad"
                    autoFocus
                  />
                  <View style={styles.budgetButtonsRow}>
                    <TouchableOpacity
                      style={[styles.budgetCancelBtn, { backgroundColor: currentTheme.border }]}
                      onPress={() => {
                        setBudgetCategoryEdit(null);
                        setBudgetLimitInput('');
                        setEditingBudgetId(null);
                      }}
                    >
                      <Text style={[styles.budgetCancelBtnText, { color: currentTheme.text }]}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.budgetSaveBtn, { backgroundColor: currentTheme.accent }]}
                      onPress={saveBudget}
                      disabled={!budgetLimitInput}
                    >
                      <Text style={styles.budgetSaveBtnText}>Save Budget</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Current Budgets List */}
              <View style={styles.budgetsListSection}>
                <Text style={[styles.budgetsListTitle, { color: currentTheme.text }]}>Current Budgets</Text>
                
                {getBudgetsForCurrentMonth().length === 0 ? (
                  <View style={[styles.noBudgetsCard, { backgroundColor: currentTheme.card }]}>
                    <Text style={[styles.noBudgetsText, { color: currentTheme.secondaryText }]}>
                      No budgets set for this month
                    </Text>
                  </View>
                ) : (
                  getBudgetsForCurrentMonth().map((budget) => {
                    // Calculate spent dynamically from transactions
                    const spent = getSpentForCategory(budget.category, currentMonthYear.month, currentMonthYear.year);
                    const remaining = Math.max(0, budget.limit - spent);
                    const percentage = Math.min(100, (spent / budget.limit) * 100);
                    const isOverBudget = spent > budget.limit;
                    const isHighSpend = percentage >= 85;
                    const categoryInfo = BUDGET_CATEGORIES_WITH_ICONS[budget.category] || { name: budget.category, color: '#6B7280', icon: Wallet };

                    return (
                      <View key={budget.id} style={[styles.budgetCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}>
                        {/* Category Header */}
                        <View style={[styles.budgetCardHeader, { justifyContent: 'space-between' }]}>
                          <View style={styles.budgetCategoryInfo}>
                            <View style={[styles.budgetCategoryIcon, { backgroundColor: categoryInfo.color + '20' }]}>
                              {React.createElement(categoryInfo.icon, {
                                size: 20,
                                color: categoryInfo.color,
                              })}
                            </View>
                            <Text style={[styles.budgetCategoryName, { color: currentTheme.text }]}>{budget.category}</Text>
                          </View>
                          <Text style={[styles.percentageTextModal, { color: isHighSpend ? '#EF4444' : currentTheme.accent, fontWeight: '700' }]}>
                            {percentage.toFixed(0)}%
                          </Text>
                          <View style={styles.budgetCardActions}>
                            <TouchableOpacity
                              style={[styles.budgetEditBtn, { backgroundColor: currentTheme.accent + '20' }]}
                              onPress={() => handleEditBudget(budget)}
                            >
                              <Edit size={16} color={currentTheme.accent} />
                            </TouchableOpacity>
                            <TouchableOpacity
                              style={[styles.budgetDeleteBtn, { backgroundColor: '#FEE2E2' }]}
                              onPress={() => handleDeleteBudget(budget.id)}
                            >
                              <Trash2 size={16} color="#EF4444" />
                            </TouchableOpacity>
                          </View>
                        </View>

                        {/* Progress Bar */}
                        <View style={styles.budgetProgressSection}>
                          <View style={[styles.progressBar, { backgroundColor: currentTheme.tertiaryBackground }]}>
                            <View
                              style={[
                                styles.progressFill,
                                {
                                  width: `${percentage}%`,
                                  backgroundColor: isOverBudget ? '#EF4444' : (isHighSpend ? '#F59E0B' : currentTheme.accent),
                                },
                              ]}
                            />
                          </View>

                          {/* Budget Stats */}
                          <View style={styles.budgetStats}>
                            <View style={styles.budgetStatItem}>
                              <Text style={[styles.budgetStatLabel, { color: currentTheme.secondaryText }]}>Spent</Text>
                              <Text style={[styles.budgetStatValue, { color: isOverBudget ? '#EF4444' : currentTheme.text }]}>
                                {currencySymbol}{spent.toFixed(0)}
                              </Text>
                            </View>
                            <View style={styles.budgetStatDivider} />
                            <View style={styles.budgetStatItem}>
                              <Text style={[styles.budgetStatLabel, { color: currentTheme.secondaryText }]}>Limit</Text>
                              <Text style={[styles.budgetStatValue, { color: currentTheme.text }]}>
                                {currencySymbol}{budget.limit.toFixed(0)}
                              </Text>
                            </View>
                            <View style={styles.budgetStatDivider} />
                            <View style={styles.budgetStatItem}>
                              <Text style={[styles.budgetStatLabel, { color: currentTheme.secondaryText }]}>Remaining</Text>
                              <Text style={[styles.budgetStatValue, { color: isHighSpend ? '#EF4444' : (remaining > 0 ? '#10B981' : '#EF4444') }]}>
                                {currencySymbol}{remaining.toFixed(0)}
                              </Text>
                            </View>
                          </View>

                          {isOverBudget && (
                            <View style={styles.overBudgetWarning}>
                              <Text style={styles.overBudgetText}>
                                ⚠ Over budget by {currencySymbol}{(spent - budget.limit).toFixed(0)}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    );
                  })
                )}
              </View>

              <View style={styles.budgetBottomPadding} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Category Details Modal - Shows all transactions for selected category */}
      <Modal
        visible={showCategoryDetailsModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowCategoryDetailsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                {selectedChartCategory} Transactions
              </Text>
              <TouchableOpacity onPress={() => setShowCategoryDetailsModal(false)}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.dayTransactionsList} showsVerticalScrollIndicator={false}>
              {selectedChartCategory && transactions
                .filter(t => t.category === selectedChartCategory && t.type === 'expense')
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map(transaction => (
                  <TouchableOpacity
                    key={transaction.id}
                    style={[styles.dayTransactionCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                    activeOpacity={0.8}
                    onPress={() => {
                      setEditTx(transaction);
                      setShowCategoryDetailsModal(false);
                      setShowAddModal(true);
                      setSelectedType(transaction.type);
                      setSelectedCategory(transaction.category);
                      setResult(transaction.amount.toString());
                      setIsCalculated(true);
                      setNotes(transaction.notes || '');
                    }}
                    onLongPress={() => handleRemoveTransaction(transaction.id)}
                  >
                    <View style={styles.dayTransactionLeft}>
                      <Text style={[styles.dayTransactionCategory, { color: currentTheme.text }]}>{transaction.category}</Text>
                      <Text style={[styles.dayTransactionDate, { color: currentTheme.secondaryText }]}>
                        {new Date(transaction.date).toLocaleDateString('en-IN')}
                      </Text>
                      {transaction.notes && (
                        <Text style={[styles.dayTransactionNotes, { color: currentTheme.secondaryText }]}>
                          {transaction.notes}
                        </Text>
                      )}
                    </View>
                    <View style={styles.dayTransactionRight}>
                      <Text style={[styles.dayTransactionAmount, styles.expenseText]}>
                        -{currencySymbol}{transaction.amount}
                      </Text>
                      <View style={styles.transactionActions}>
                        <TouchableOpacity
                          style={[styles.editIconButton, { backgroundColor: currentTheme.accent + '20' }]}
                          onPress={() => {
                            setEditTx(transaction);
                            setShowCategoryDetailsModal(false);
                            setShowAddModal(true);
                            setSelectedType(transaction.type);
                            setSelectedCategory(transaction.category);
                            setResult(transaction.amount.toString());
                            setIsCalculated(true);
                            setNotes(transaction.notes || '');
                          }}
                        >
                          <Edit size={14} color={currentTheme.accent} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.deleteButtonSmall}
                          onPress={() => handleRemoveTransaction(transaction.id)}
                        >
                          <Trash2 size={14} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              {selectedChartCategory && transactions.filter(t => t.category === selectedChartCategory && t.type === 'expense').length === 0 && (
                <Text style={[styles.emptyDayText, { color: currentTheme.secondaryText }]}>
                  No transactions for this category
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* All Transactions History Modal */}
      <Modal
        visible={showAllTransactionsModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAllTransactionsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                Transaction History
              </Text>
              <TouchableOpacity onPress={() => setShowAllTransactionsModal(false)}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.dayTransactionsList} showsVerticalScrollIndicator={false}>
              {transactions.length > 0 ? (
                (() => {
                  // Group transactions by month (newest month first)
                  const sortedTx = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                  const groupedByMonth = sortedTx.reduce((acc, tx) => {
                    const txDate = new Date(tx.date);
                    const monthKey = `${txDate.getFullYear()}-${String(txDate.getMonth() + 1).padStart(2, '0')}`;
                    const monthName = txDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });
                    
                    if (!acc[monthKey]) {
                      acc[monthKey] = { monthName, transactions: [] };
                    }
                    acc[monthKey].transactions.push(tx);
                    return acc;
                  }, {} as Record<string, { monthName: string; transactions: typeof transactions }>);

                  return Object.entries(groupedByMonth).map(([monthKey, { monthName, transactions: monthTxs }]) => (
                    <View key={monthKey}>
                      <Text style={[styles.monthGroupHeader, { color: currentTheme.accent, paddingHorizontal: 16, paddingVertical: 12, marginTop: 8, fontSize: 13, fontWeight: '600' }]}>
                        {monthName}
                      </Text>
                      {monthTxs.map(transaction => (
                        <TouchableOpacity
                          key={transaction.id}
                          style={[styles.dayTransactionCard, { backgroundColor: currentTheme.card, borderColor: currentTheme.border }]}
                          activeOpacity={0.8}
                          onPress={() => {
                            setEditTx(transaction);
                            setShowAllTransactionsModal(false);
                            setShowAddModal(true);
                            setSelectedType(transaction.type);
                            setSelectedCategory(transaction.category);
                            setResult(transaction.amount.toString());
                            setIsCalculated(true);
                            setNotes(transaction.notes || '');
                          }}
                          onLongPress={() => handleRemoveTransaction(transaction.id)}
                        >
                          <View style={styles.dayTransactionLeft}>
                            <Text style={[styles.dayTransactionCategory, { color: currentTheme.text }]}>{transaction.category}</Text>
                            <Text style={[styles.dayTransactionDate, { color: currentTheme.secondaryText }]}>
                              {new Date(transaction.date).toLocaleDateString('en-IN')}
                            </Text>
                            {transaction.notes && (
                              <Text style={[styles.dayTransactionNotes, { color: currentTheme.secondaryText }]} numberOfLines={1}>
                                {transaction.notes}
                              </Text>
                            )}
                          </View>
                          <View style={styles.dayTransactionRight}>
                            <Text style={[
                              styles.dayTransactionAmount,
                              transaction.type === 'income' ? styles.incomeText : styles.expenseText
                            ]}>
                              {transaction.type === 'income' ? '+' : '-'}{currencySymbol}{transaction.amount}
                            </Text>
                            <View style={styles.transactionActions}>
                              <TouchableOpacity
                                style={[styles.editIconButton, { backgroundColor: currentTheme.accent + '20' }]}
                                onPress={() => {
                                  setEditTx(transaction);
                                  setShowAllTransactionsModal(false);
                                  setShowAddModal(true);
                                  setSelectedType(transaction.type);
                                  setSelectedCategory(transaction.category);
                                  setResult(transaction.amount.toString());
                                  setIsCalculated(true);
                                  setNotes(transaction.notes || '');
                                }}
                              >
                                <Edit size={14} color={currentTheme.accent} />
                              </TouchableOpacity>
                              <TouchableOpacity
                                style={styles.deleteButtonSmall}
                                onPress={() => handleRemoveTransaction(transaction.id)}
                              >
                                <Trash2 size={14} color="#EF4444" />
                              </TouchableOpacity>
                            </View>
                          </View>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ));
                })()
              ) : (
                <Text style={[styles.emptyDayText, { color: currentTheme.secondaryText }]}>
                  No transactions yet
                </Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Spending Table Modal - 12 Months Income & Expense as Vertical Table */}
      <Modal
        visible={showSpendingTableModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowSpendingTableModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: currentTheme.secondaryBackground }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: currentTheme.text }]}>
                12-Month Spending Overview
              </Text>
              <TouchableOpacity onPress={() => setShowSpendingTableModal(false)}>
                <X size={24} color={currentTheme.secondaryText} />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.spendingTableScroll}
              showsVerticalScrollIndicator={true}
              scrollEventThrottle={16}
            >
              <View style={styles.spendingTableVertical}>
                {/* Header Row - Static */}
                <View style={[styles.spendingTableVerticalRow, styles.spendingTableVerticalHeader, { backgroundColor: currentTheme.card, borderBottomColor: currentTheme.border }]}>
                  <View style={styles.spendingVerticalMonthCell}>
                    <Text style={[styles.spendingVerticalCellLabel, { color: currentTheme.text }]}>Month</Text>
                  </View>
                  <View style={styles.spendingVerticalValueCell}>
                    <Text style={[styles.spendingVerticalCellLabel, { color: '#22C55E', fontWeight: '700' }]}>Income</Text>
                  </View>
                  <View style={styles.spendingVerticalValueCell}>
                    <Text style={[styles.spendingVerticalCellLabel, { color: '#EF4444', fontWeight: '700' }]}>Expense</Text>
                  </View>
                  <View style={styles.spendingVerticalValueCell}>
                    <Text style={[styles.spendingVerticalCellLabel, { color: currentTheme.text, fontWeight: '700' }]}>Net</Text>
                  </View>
                </View>

                {/* Data Rows - One month per row */}
                {[...monthsList].reverse().map((month, idx) => {
                  const monthKey = month.key;
                  const monthIncome = monthlyData.income[monthKey] || 0;
                  const monthExpense = monthlyData.expense[monthKey] || 0;
                  const monthNet = monthIncome - monthExpense;
                  const isPositive = monthNet >= 0;

                  return (
                    <View 
                      key={monthKey}
                      style={[
                        styles.spendingTableVerticalRow, 
                        { 
                          backgroundColor: currentTheme.card,
                          borderBottomColor: currentTheme.border
                        }
                      ]}
                    >
                      <View style={styles.spendingVerticalMonthCell}>
                        <Text style={[styles.spendingVerticalMonthName, { color: currentTheme.text }]}>
                          {month.fullName}
                        </Text>
                        <Text style={[styles.spendingVerticalYear, { color: currentTheme.secondaryText }]}>
                          {month.year}
                        </Text>
                      </View>
                      <View style={styles.spendingVerticalValueCell}>
                        <Text style={[styles.spendingVerticalValue, { color: '#22C55E' }]}>
                          {monthIncome > 0 ? currencySymbol + (monthIncome / 1000).toFixed(1) + 'k' : '—'}
                        </Text>
                      </View>
                      <View style={styles.spendingVerticalValueCell}>
                        <Text style={[styles.spendingVerticalValue, { color: '#EF4444' }]}>
                          {monthExpense > 0 ? currencySymbol + (monthExpense / 1000).toFixed(1) + 'k' : '—'}
                        </Text>
                      </View>
                      <View style={styles.spendingVerticalValueCell}>
                        <Text style={[styles.spendingVerticalValue, { color: isPositive ? '#22C55E' : '#EF4444' }]}>
                          {isPositive ? '+' : ''}{currencySymbol}{(monthNet / 1000).toFixed(1)}k
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  incomeText: {
    color: '#22C55E',
  },
  expenseText: {
    color: '#EF4444',
  },
  divider: {
    width: 1,
    backgroundColor: '#E5E7EB',
  },
  calendarSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    paddingBottom: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: -4,
  },
  calendarDay: {
    width: '13%',
    aspectRatio: 1,
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 2,
    paddingHorizontal: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayToday: {
    borderWidth: 2,
  },
  calendarDate: {
    fontSize: 11,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 1,
  },
  calendarIncome: {
    fontSize: 6.5,
    color: '#22C55E',
    fontWeight: '600',
  },
  calendarExpense: {
    fontSize: 6.5,
    color: '#EF4444',
    fontWeight: '600',
  },
  categoriesSection: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginBottom: 8,
  },
  categoriesScroll: {
    flexDirection: 'row',
  },
  categoryChip: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#92400E',
  },
  transactionsSection: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
  },
  transactionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  transactionLeft: {
    flex: 1,
  },
  transactionCategory: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  transactionNotes: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
  transactionRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomPadding: {
    height: 80,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF5722',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 20,
    maxHeight: '90%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  stepIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E5E7EB',
  },
  stepDotActive: {
    backgroundColor: '#FF5722',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: '#E5E7EB',
  },
  stepDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  calculatorDisplay: {
    backgroundColor: '#F8F9FA',
    borderRadius: 0,
    padding: 20,
    paddingHorizontal: 20,
    marginBottom: 8,
    marginTop: 0,
    marginHorizontal: 0,
    minHeight: 100,
    justifyContent: 'center',
  },
  expressionText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'right',
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 8,
    gap: 12,
  },
  resultText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#22C55E',
  },
  equalsButtonSmall: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#FF5722',
    alignItems: 'center',
    justifyContent: 'center',
  },
  equalsButtonSmallText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  typeSelector: {
    gap: 12,
  },
  typeCard: {
    padding: 24,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'transparent',
    marginBottom: 12,
  },
  expenseCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
  },
  incomeCard: {
    backgroundColor: '#F0FDF4',
    borderColor: '#22C55E',
  },
  typeCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  typeCardAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  selectedInfo: {
    backgroundColor: '#F8F9FA',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  selectedAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FF5722',
  },
  calculator: {
    marginBottom: 0,
    marginTop: 0,
    marginHorizontal: 0,
    paddingHorizontal: 20,
  },
  calcRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  calcButton: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calcButtonText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
  },
  operatorButton: {
    backgroundColor: '#FEF3C7',
  },
  operatorText: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F59E0B',
  },
  backspaceText: {
    color: '#EF4444',
    fontSize: 28,
  },
  clearText: {
    color: '#EF4444',
  },
  nextButton: {
    backgroundColor: '#FF5722',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  nextButtonDisabled: {
    opacity: 0.5,
  },
  nextButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  categoriesList: {
    maxHeight: 200,
    marginBottom: 16,
  },
  categoryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
  },
  categoryCardActive: {
    backgroundColor: '#FF5722',
  },
  categoryCardText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  categoryCardTextActive: {
    color: '#FFFFFF',
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  submitButton: {
    backgroundColor: '#FF5722',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  dayTransactionsList: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  dayTransactionCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayTransactionLeft: {
    flex: 1,
  },
  dayTransactionCategory: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  dayTransactionDate: {
    fontSize: 12,
    color: '#6B7280',
  },
  dayTransactionNotes: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 2,
  },
  dayTransactionRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  transactionActions: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  dayTransactionAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  editIconButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  editButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyDayText: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 14,
    paddingVertical: 24,
  },
  fixedBottomSection: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopWidth: 1,
    backgroundColor: 'transparent',
  },
  oneStepContent: {
    flex: 1,
    paddingHorizontal: 0,
    paddingTop: 12,
    marginBottom: 0,
    minHeight: 0,
  },
  typeTabsContainer: {
    flexDirection: 'row',
    marginBottom: 0,
    marginTop: 0,
    marginHorizontal: 0,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: '#E5E7EB',
    gap: 0,
  },
  typeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  typeTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  categoriesListOneStep: {
    maxHeight: 150,
    marginBottom: 12,
  },
  operatorButtonLarge: {
    flex: 0.8,
  },
  accountsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    justifyContent: 'space-between',
  },
  accountCard: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accountLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  categoryCardWithIcon: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 14,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  categoryIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  categoryIconBg: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addCategoryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  addCategoryBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  colorPickerGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  colorOption: {
    width: '22%',
    aspectRatio: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#000000',
  },
  // Advanced Custom Category Styles
  customCategoryScroll: {
    flex: 1,
  },
  previewSection: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    backgroundColor: '#F8F9FA',
  },
  previewLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 2,
    borderRadius: 12,
    padding: 12,
    backgroundColor: 'transparent',
  },
  previewIcon: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewContent: {
    flex: 1,
  },
  previewName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  previewColor: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 10,
  },
  advancedInput: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    fontWeight: '500',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
  charCount: {
    fontSize: 11,
    marginTop: 6,
    fontWeight: '500',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  iconOption: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    flexDirection: 'column',
  },
  advancedColorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
  advancedColorOption: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  colorCheckmark: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  colorLabel: {
    position: 'absolute',
    bottom: 6,
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  createCategoryButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  createCategoryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  dropdownButton: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  dropdownButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dropdownMenu: {
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    maxHeight: 250,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
  },
  dropdownItemText: {
    fontSize: 14,
    flex: 1,
  },
  categoryIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topActionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  mainTopActionBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FCD34D',
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  notesInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    fontWeight: '400',
    minHeight: 50,
    textAlignVertical: 'top',
  },
  gridContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  threeColumnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridCell: {
    width: '31%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    paddingVertical: 8,
  },
  gridIconSmall: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  gridCellLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    color: '#111827',
  },
  customCategoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  accountCategoryButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  smallIconBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  accountCategoryButtonText: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  selectModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 20,
    maxHeight: '90%',
    flex: 1,
    display: 'flex',
  },
  selectModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  selectModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  selectModalGrid: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  accountCategoryGridItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  gridIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  gridItemLabel: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    color: '#111827',
  },
  // New Budget and Chart Styles
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerButtonsGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  budgetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  budgetButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  chartSectionWrapper: {
    paddingVertical: 16,
  },
  budgetSummarySection: {
    marginBottom: 16,
  },
  budgetQuickButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetQuickButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  noBudgetCard: {
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noBudgetText: {
    fontSize: 14,
    marginBottom: 12,
  },
  setBudgetBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  setBudgetBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  budgetSummaryCard: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  budgetIconSmall: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  budgetCategoryNameSmall: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressBarSmall: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFillSmall: {
    height: '100%',
    borderRadius: 3,
  },
  budgetSmallText: {
    fontSize: 11,
    fontWeight: '500',
  },
  percentageText: {
    fontSize: 13,
    fontWeight: '700',
    minWidth: 40,
    textAlign: 'right',
  },
  percentageTextModal: {
    fontSize: 16,
    fontWeight: '700',
    minWidth: 50,
    textAlign: 'center',
  },
  recentTransactionsSection: {
    marginTop: 12,
    marginBottom: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewAllButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#8B5CF6',
  },
  viewAllButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  recentTransactionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
  },
  recentTransactionLeft: {
    flex: 1,
    justifyContent: 'center',
  },
  recentTransactionCategory: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  recentTransactionDate: {
    fontSize: 11,
    marginBottom: 2,
  },
  recentTransactionNotes: {
    fontSize: 11,
    marginTop: 2,
  },
  recentTransactionRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  recentTransactionAmount: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyTransactionsText: {
    textAlign: 'center',
    fontSize: 13,
    paddingVertical: 16,
  },
  emptyChartCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  emptyChartText: {
    fontSize: 14,
    fontWeight: '500',
  },
  budgetModalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: 20,
    maxHeight: '95%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  budgetModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  budgetModalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  budgetScrollView: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  addBudgetSection: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  addBudgetTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  addBudgetSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 12,
  },
  selectedCategoryLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 12,
  },
  categorySelectButton: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  categorySelectText: {
    fontSize: 14,
    fontWeight: '500',
  },
  budgetInputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  budgetInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    marginBottom: 14,
  },
  budgetButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  budgetCancelBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  budgetCancelBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  budgetSaveBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  budgetSaveBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  categoryGridSection: {
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryGridItem: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  categoryGridItemText: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 6,
    textAlign: 'center',
  },
  budgetsListSection: {
    marginBottom: 16,
  },
  budgetsListTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
  },
  noBudgetsCard: {
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
  },
  noBudgetsText: {
    fontSize: 14,
    fontWeight: '500',
  },
  budgetCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  budgetCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  budgetCategoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  budgetCategoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetCategoryName: {
    fontSize: 15,
    fontWeight: '700',
  },
  budgetCardActions: {
    flexDirection: 'row',
    gap: 8,
  },
  budgetEditBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetDeleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  budgetProgressSection: {
    gap: 12,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  budgetStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  budgetStatLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 2,
  },
  budgetStatValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  budgetStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#E5E7EB',
  },
  overBudgetWarning: {
    marginTop: 8,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  overBudgetText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  budgetBottomPadding: {
    height: 40,
  },
  monthlyChartSection: {
    marginTop: 24,
    marginBottom: 16,
  },
  monthlyChartScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  monthlyChartContainer: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 0,
  },
  monthlyChartColumn: {
    width: 56,
    alignItems: 'center',
  },
  monthLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  monthlyChartBars: {
    flexDirection: 'column',
    alignItems: 'center',
    height: 110,
    justifyContent: 'flex-end',
  },
  barWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  bar: {
    width: 16,
    borderRadius: 2,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 9,
    fontWeight: '500',
    marginTop: 2,
    textAlign: 'center',
  },
  chartLegend: {
    flexDirection: 'row',
    gap: 24,
    justifyContent: 'center',
    paddingVertical: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 12,
    fontWeight: '500',
  },
  spendingTableScroll: {
    flex: 1,
  },
  spendingTable: {
    flexDirection: 'column',
  },
  spendingTableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
  },
  spendingTableHeader: {
    borderBottomWidth: 2,
  },
  spendingTableCell: {
    width: 70,
    paddingVertical: 12,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderBottomWidth: 1,
  },
  spendingTableLabelCell: {
    width: 60,
    minWidth: 60,
  },
  spendingTableMonthCell: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  spendingCellLabel: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  spendingMonthHeader: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  spendingMonthSubHeader: {
    fontSize: 8,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 2,
  },
  spendingRowLabel: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  spendingCellValue: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  monthGroup: {
    marginBottom: 16,
  },
  monthGroupHeader: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  spendingTableVertical: {
    flexDirection: 'column',
  },
  spendingTableVerticalRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  spendingTableVerticalHeader: {
    borderBottomWidth: 2,
    paddingVertical: 14,
  },
  spendingVerticalMonthCell: {
    flex: 1.2,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  spendingVerticalValueCell: {
    flex: 0.9,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  spendingVerticalCellLabel: {
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  spendingVerticalMonthName: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'left',
    marginBottom: 2,
  },
  spendingVerticalYear: {
    fontSize: 10,
    fontWeight: '400',
    textAlign: 'left',
  },
  spendingVerticalValue: {
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
});
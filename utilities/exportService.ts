import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, Budget } from '@/providers/AppProvider';
import { Alert, Platform } from 'react-native';
import { SharingModule } from '@/types';

// Type definitions for expo modules
type FileSystemModule = typeof FileSystem & { 
  documentDirectory?: string;
  cacheDirectory?: string;
};

// Optional import with fallback for expo-sharing
let Sharing: SharingModule | null = null;
try {
  Sharing = require('expo-sharing');
} catch (e) {
  // expo-sharing not available
  Sharing = null;
}

/**
 * Download file to device using sharing
 */
const downloadFile = async (
  fileName: string,
  mimeType: string,
  fileContent: string
): Promise<{ success: boolean; path?: string; error?: string }> => {
  try {
    const fs = FileSystem as any;
    
    // Get appropriate directory
    const baseDir = fs.documentDirectory || fs.cacheDirectory;
    
    if (!baseDir) {
      return { success: false, error: 'Unable to access device storage' };
    }

    // Write file
    const fileUri = `${baseDir}${fileName}`;
    
    await FileSystem.writeAsStringAsync(fileUri, fileContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    // Use sharing to download file
    if (Sharing) {
      try {
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(fileUri, {
            mimeType: mimeType,
            dialogTitle: `Save ${fileName}`,
          });
          return { success: true, path: fileName };
        }
      } catch (shareError) {
        // If sharing cancelled but file created, return success
        return { success: true, path: fileName };
      }
    }

    // If no sharing, file is still saved
    return { success: true, path: fileName };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown download error'
    };
  }
};

/**
 * Export Service - Professional Data Export Functionality
 * Handles CSV and JSON exports for financial data
 */

/**
 * Convert transactions to CSV format
 */
export const transactionsToCSV = (
  transactions: Transaction[],
  currencySymbol: string = '₹'
): string => {
  // CSV Header
  const headers = [
    'Date',
    'Type',
    'Category',
    'Amount',
    'Currency',
    'Account',
    'Notes',
  ];

  // Convert transaction data to CSV rows
  const rows = transactions.map((tx) => [
    new Date(tx.date).toLocaleDateString('en-IN'),
    tx.type.toUpperCase(),
    tx.category,
    tx.amount.toFixed(2),
    currencySymbol,
    'General', // Account information - extended from transaction object if available
    tx.notes || '',
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row
        .map((cell) => {
          // Escape quotes and wrap in quotes if contains comma or quote
          const cellStr = String(cell);
          if (cellStr.includes(',') || cellStr.includes('"')) {
            return `"${cellStr.replace(/"/g, '""')}"`;
          }
          return cellStr;
        })
        .join(',')
    ),
  ].join('\n');

  return csvContent;
};

/**
 * Convert budgets to CSV format
 */
export const budgetsToCSV = (
  budgets: Budget[],
  currencySymbol: string = '₹'
): string => {
  const headers = [
    'Category',
    'Limit Amount',
    'Spent Amount',
    'Remaining',
    'Percentage Used',
    'Month',
    'Year',
    'Currency',
  ];

  const rows = budgets.map((budget) => {
    const remaining = budget.limit - budget.spent;
    const percentageUsed = ((budget.spent / budget.limit) * 100).toFixed(1);
    const monthNames = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ];

    return [
      budget.category,
      budget.limit.toFixed(2),
      budget.spent.toFixed(2),
      remaining.toFixed(2),
      `${percentageUsed}%`,
      monthNames[budget.month - 1] || `Month ${budget.month}`,
      budget.year,
      currencySymbol,
    ];
  });

  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row
        .map((cell) => {
          const cellStr = String(cell);
          if (cellStr.includes(',') || cellStr.includes('"')) {
            return `"${cellStr.replace(/"/g, '""')}"`;
          }
          return cellStr;
        })
        .join(',')
    ),
  ].join('\n');

  return csvContent;
};

/**
 * Create comprehensive money section export with summary
 */
export const createMoneyExportCSV = (
  transactions: Transaction[],
  budgets: Budget[],
  currencySymbol: string = '₹'
): string => {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const net = totalIncome - totalExpense;
  const exportDate = new Date().toLocaleString('en-IN');

  // Summary section
  const summaryLines = [
    '=== MONEY SECTION EXPORT REPORT ===',
    `Export Date: ${exportDate}`,
    `Currency: ${currencySymbol}`,
    '',
    '--- FINANCIAL SUMMARY ---',
    `Total Income: ${currencySymbol}${totalIncome.toFixed(2)}`,
    `Total Expense: ${currencySymbol}${totalExpense.toFixed(2)}`,
    `Net Balance: ${currencySymbol}${net.toFixed(2)}`,
    `Total Transactions: ${transactions.length}`,
    '',
    '--- TRANSACTIONS ---',
  ];

  // Transactions section
  const transactionsCSV = transactionsToCSV(transactions, currencySymbol);
  const transactionLines = transactionsCSV.split('\n');

  // Budgets section
  const budgetsSummary = [
    '',
    '--- BUDGET SUMMARY ---',
  ];

  if (budgets.length > 0) {
    const budgetsCSV = budgetsToCSV(budgets, currencySymbol);
    budgetsSummary.push(...budgetsCSV.split('\n'));
  } else {
    budgetsSummary.push('No budgets set');
  }

  // Combine all sections
  const fullCSV = [
    ...summaryLines,
    ...transactionLines,
    ...budgetsSummary,
  ].join('\n');

  return fullCSV;
};

/**
 * Generate JSON export with all financial data
 */
export const createMoneyExportJSON = (
  transactions: Transaction[],
  budgets: Budget[],
  currencySymbol: string = '₹'
) => {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    exportDate: new Date().toISOString(),
    currency: currencySymbol,
    summary: {
      totalIncome,
      totalExpense,
      net: totalIncome - totalExpense,
      transactionCount: transactions.length,
      budgetCount: budgets.length,
    },
    transactions: transactions.map((tx) => ({
      ...tx,
      date: new Date(tx.date).toLocaleDateString('en-IN'),
    })),
    budgets: budgets.map((budget) => ({
      ...budget,
      remaining: budget.limit - budget.spent,
      percentageUsed: ((budget.spent / budget.limit) * 100).toFixed(1),
    })),
  };
};

/**
 * Create habit tracking data export to CSV
 * Exports last 6 months of habit data
 */
export const createHabitExportCSV = (
  habits: Array<any>,
  habitLogs: Array<any>
): string => {
  const last6Months = new Date();
  last6Months.setMonth(last6Months.getMonth() - 6);
  
  const recentLogs = habitLogs.filter(log => new Date(log.date) >= last6Months);
  const exportDate = new Date().toLocaleString('en-IN');

  // Summary section
  const summaryLines = [
    '=== HABIT TRACKING EXPORT REPORT ===',
    `Export Date: ${exportDate}`,
    `Data Period: Last 6 Months`,
    '',
    '--- HABIT SUMMARY ---',
    `Total Habits Tracked: ${habits.length}`,
    `Total Habit Entries: ${recentLogs.length}`,
  ];

  // Calculate completion percentage
  const completedLogs = recentLogs.filter(log => log.completed).length;
  const completionPercent = recentLogs.length > 0 ? ((completedLogs / recentLogs.length) * 100).toFixed(1) : '0';
  summaryLines.push(`Overall Completion Rate: ${completionPercent}%`);
  summaryLines.push('');

  // Habit details section
  summaryLines.push('--- HABITS DETAILS ---');
  summaryLines.push('Habit Name,Color,Icon,Total Logs,Completed,Completion %,Streak');
  
  habits.forEach(habit => {
    const habitLogList = recentLogs.filter(log => log.habitId === habit.id);
    const completed = habitLogList.filter(log => log.completed).length;
    const percent = habitLogList.length > 0 ? ((completed / habitLogList.length) * 100).toFixed(1) : '0';
    const row = `"${habit.title}","${habit.color}","${habit.icon || 'N/A'}",${habitLogList.length},${completed},${percent}%,${habit.streak || 0}`;
    summaryLines.push(row);
  });

  // Detailed logs section (last 3 months for detailed view)
  summaryLines.push('');
  summaryLines.push('--- DETAILED HABIT LOGS (Last 3 Months) ---');
  summaryLines.push('Date,Habit Name,Completed');
  
  const last3Months = new Date();
  last3Months.setMonth(last3Months.getMonth() - 3);
  const recentDetailedLogs = recentLogs.filter(log => new Date(log.date) >= last3Months);
  
  recentDetailedLogs
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .forEach(log => {
      const habit = habits.find(h => h.id === log.habitId);
      const dateStr = new Date(log.date).toLocaleDateString('en-IN');
      const habitName = habit?.title || 'Unknown';
      const habitCompleted = log.completed ? 'Yes' : 'No';
      summaryLines.push(`"${dateStr}","${habitName}","${habitCompleted}"`);
    });

  return summaryLines.join('\n');
};

/**
 * Export combined habit and money data
 */
export const createCombinedExportCSV = (
  habits: Array<any>,
  habitLogs: Array<any>,
  transactions: Transaction[],
  budgets: Budget[],
  currencySymbol: string = '₹'
): string => {
  const habitExport = createHabitExportCSV(habits, habitLogs);
  const moneyExport = createMoneyExportCSV(transactions, budgets, currencySymbol);
  
  return `${habitExport}\n\n\n${moneyExport}`;
};

/**
 * Export money data to file with download to device
 * Returns success/error status with file name
 */
export const exportMoneyDataToFile = async (
  transactions: Transaction[],
  budgets: Budget[],
  currencySymbol: string = '₹',
  format: 'csv' | 'json' = 'csv'
): Promise<{ success: boolean; fileName?: string; error?: string }> => {
  try {
    let fileName: string;
    let fileContent: string;
    let mimeType: string;

    const timestamp = new Date().toISOString().slice(0, 10);

    if (format === 'csv') {
      fileName = `Money_Export_${timestamp}.csv`;
      fileContent = createMoneyExportCSV(transactions, budgets, currencySymbol);
      mimeType = 'text/csv';
    } else {
      fileName = `Money_Export_${timestamp}.json`;
      fileContent = JSON.stringify(
        createMoneyExportJSON(transactions, budgets, currencySymbol),
        null,
        2
      );
      mimeType = 'application/json';
    }

    // Download file to device
    const downloadResult = await downloadFile(fileName, mimeType, fileContent);

    if (!downloadResult.success) {
      return {
        success: false,
        error: downloadResult.error || 'Failed to download file. Please try again.',
      };
    }

    return {
      success: true,
      fileName: fileName,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown export error',
    };
  }
};

/**
 * Export table data as formatted text for display
 */
export const getFormattedMoneyTableText = (
  transactions: Transaction[],
  budgets: Budget[],
  currencySymbol: string = '₹'
): string => {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  let text = '';

  // Summary
  text += '╔════════════════════════════════════════╗\n';
  text += '║     FINANCIAL SUMMARY                  ║\n';
  text += '╚════════════════════════════════════════╝\n\n';

  text += `Total Income:       ${currencySymbol}${totalIncome.toFixed(2).padStart(12)}\n`;
  text += `Total Expense:      ${currencySymbol}${totalExpense.toFixed(2).padStart(12)}\n`;
  text += `──────────────────────────────────────\n`;
  text += `Net Balance:        ${currencySymbol}${(totalIncome - totalExpense).toFixed(2).padStart(12)}\n\n`;

  // Transactions Table
  text += '╔════════════════════════════════════════╗\n';
  text += '║     TRANSACTIONS TABLE                 ║\n';
  text += '╚════════════════════════════════════════╝\n\n';

  text += '┌─────────────┬──────────┬──────────┬─────────────┐\n';
  text += '│ Date        │ Type     │ Category │ Amount      │\n';
  text += '├─────────────┼──────────┼──────────┼─────────────┤\n';

  transactions.slice(0, 10).forEach((tx) => {
    const date = new Date(tx.date).toLocaleDateString('en-IN');
    const type = tx.type.substring(0, 8).padEnd(8);
    const category = tx.category.substring(0, 8).padEnd(8);
    const amount = `${currencySymbol}${tx.amount.toFixed(2)}`.padStart(11);
    text += `│ ${date.padEnd(11)} │ ${type} │ ${category} │ ${amount} │\n`;
  });

  if (transactions.length > 10) {
    text += `│ ... and ${transactions.length - 10} more transactions ...                  │\n`;
  }

  text += '└─────────────┴──────────┴──────────┴─────────────┘\n\n';

  // Budgets Table
  if (budgets.length > 0) {
    text += '╔════════════════════════════════════════╗\n';
    text += '║     BUDGETS TABLE                      ║\n';
    text += '╚════════════════════════════════════════╝\n\n';

    text += '┌───────────┬────────┬────────┬──────────────┐\n';
    text += '│ Category  │ Limit  │ Spent  │ Remaining    │\n';
    text += '├───────────┼────────┼────────┼──────────────┤\n';

    budgets.forEach((budget) => {
      const cat = budget.category.substring(0, 9).padEnd(9);
      const limit = `${currencySymbol}${budget.limit.toFixed(0)}`.padStart(6);
      const spent = `${currencySymbol}${budget.spent.toFixed(0)}`.padStart(6);
      const remaining = `${currencySymbol}${(budget.limit - budget.spent).toFixed(0)}`.padStart(12);
      text += `│ ${cat} │ ${limit} │ ${spent} │ ${remaining} │\n`;
    });

    text += '└───────────┴────────┴────────┴──────────────┘\n';
  }

  return text;
};

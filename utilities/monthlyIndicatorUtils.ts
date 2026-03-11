import { getCurrentMonthYear } from '@/utilities/dateUtils';
import { Transaction, Budget } from '@/providers/AppProvider';
import { RunSessionDTO, WeightProgressDTO, SleepSessionDTO } from '@/types';

export interface MonthlyIndicatorState {
  month: number;
  year: number;
  lastCheckedDate: string;
}

/**
 * Checks if we're on the 1st day of a new month
 * This helps determine if monthly indicators should be refreshed
 */
export const shouldResetMonthlyIndicators = (lastState?: MonthlyIndicatorState): boolean => {
  if (!lastState) {
    return false;
  }

  const current = getCurrentMonthYear();
  const today = new Date().toISOString().split('T')[0];

  // If month or year changed, we should reset
  if (lastState.month !== current.month || lastState.year !== current.year) {
    return true;
  }

  // If it's the same month but date is now the 1st and wasn't before
  const todayDate = new Date().getDate();
  if (todayDate === 1 && lastState.lastCheckedDate !== today) {
    return true;
  }

  return false;
};

/**
 * Gets the current monthly indicator state
 */
export const getCurrentMonthlyIndicatorState = (): MonthlyIndicatorState => {
  const { month, year } = getCurrentMonthYear();
  const today = new Date().toISOString().split('T')[0];

  return {
    month,
    year,
    lastCheckedDate: today,
  };
};

/**
 * Filters transactions for the current month
 */
export const getMonthlyTransactions = (
  transactions: Transaction[],
  month?: number,
  year?: number
) => {
  const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
  const targetMonth = month ?? currentMonth;
  const targetYear = year ?? currentYear;

  return transactions.filter((tx) => {
    const txDate = new Date(tx.date);
    return txDate.getMonth() === targetMonth && txDate.getFullYear() === targetYear;
  });
};

/**
 * Calculates monthly income for the given month
 */
export const getMonthlyIncome = (transactions: Transaction[], month?: number, year?: number) => {
  const monthlyTxs = getMonthlyTransactions(transactions, month, year);
  return monthlyTxs
    .filter((tx) => tx.type === 'income')
    .reduce((sum, tx) => sum + tx.amount, 0);
};

/**
 * Calculates monthly expense for the given month
 */
export const getMonthlyExpense = (transactions: Transaction[], month?: number, year?: number) => {
  const monthlyTxs = getMonthlyTransactions(transactions, month, year);
  return monthlyTxs
    .filter((tx) => tx.type === 'expense')
    .reduce((sum, tx) => sum + tx.amount, 0);
};

/**
 * Calculates net savings for the given month
 */
export const getMonthlyNetSavings = (transactions: Transaction[], month?: number, year?: number) => {
  const income = getMonthlyIncome(transactions, month, year);
  const expense = getMonthlyExpense(transactions, month, year);
  return income - expense;
};

/**
 * Filters run sessions for the current month
 */
export const getMonthlyRunSessions = (
  runSessions: RunSessionDTO[],
  month?: number,
  year?: number
) => {
  const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
  const targetMonth = month ?? currentMonth;
  const targetYear = year ?? currentYear;

  return runSessions.filter((session) => {
    const sessionDate = new Date(session.date);
    return sessionDate.getMonth() === targetMonth && sessionDate.getFullYear() === targetYear;
  });
};

/**
 * Calculates total distance for the current month
 */
export const getMonthlyDistance = (runSessions: RunSessionDTO[], month?: number, year?: number) => {
  const monthlySessions = getMonthlyRunSessions(runSessions, month, year);
  return monthlySessions.reduce((sum, session) => sum + session.distance, 0);
};

/**
 * Calculates total steps for the current month
 */
export const getMonthlySteps = (runSessions: RunSessionDTO[], month?: number, year?: number) => {
  const monthlySessions = getMonthlyRunSessions(runSessions, month, year);
  return monthlySessions.reduce((sum, session) => sum + session.steps, 0);
};

/**
 * Month Navigation Utilities for Option 2 Habit Grid
 * 
 * Provides controlled month-based navigation for the habit card grid in Option 2,
 * with strict bounds checking (12-month lookback) and deterministic state management.
 */

/**
 * Represents a calendar month in YYYY-MM format
 */
export type MonthString = string; // Format: "2026-02"

/**
 * Month navigation state and boundaries
 */
export interface MonthNavigationState {
  currentMonth: MonthString;
  minMonth: MonthString;
  maxMonth: MonthString;
}

/**
 * Get the current month as a MonthString (e.g., "2026-02" for February 2026)
 */
export function getCurrentMonth(): MonthString {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Calculate the minimum allowed month (12 months before current)
 * Example: If current is February 2026, minimum is March 2025
 */
export function getMinAllowedMonth(currentDate: Date = new Date()): MonthString {
  const date = new Date(currentDate);
  date.setMonth(date.getMonth() - 11); // 12 months back = -11 from current
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Parse a MonthString into a Date object (first day of the month)
 */
export function monthStringToDate(monthStr: MonthString): Date {
  const [year, month] = monthStr.split('-').map(Number);
  return new Date(year, month - 1, 1);
}

/**
 * Add months to a MonthString
 * Positive delta = forward in time, Negative = backward in time
 */
export function addMonths(monthStr: MonthString, delta: number): MonthString {
  const date = monthStringToDate(monthStr);
  date.setMonth(date.getMonth() + delta);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

/**
 * Compare two MonthStrings
 * Returns: -1 if a < b, 0 if a === b, 1 if a > b
 */
export function compareMonths(a: MonthString, b: MonthString): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/**
 * Clamp a month to the allowed range [minMonth, maxMonth]
 */
export function clampMonth(
  month: MonthString,
  minMonth: MonthString,
  maxMonth: MonthString
): MonthString {
  if (compareMonths(month, minMonth) < 0) return minMonth;
  if (compareMonths(month, maxMonth) > 0) return maxMonth;
  return month;
}

/**
 * Initialize month navigation state
 * Sets up the current month and 12-month bounds
 */
export function initializeMonthNavigation(
  currentDate: Date = new Date()
): MonthNavigationState {
  const currentMonth = getCurrentMonth();
  const minMonth = getMinAllowedMonth(currentDate);
  const maxMonth = currentMonth; // Always the current month

  return {
    currentMonth,
    minMonth,
    maxMonth,
  };
}

/**
 * Navigate to a neighboring month (with bounds checking)
 * direction: 1 = next (more recent), -1 = previous (older)
 */
export function navigateMonth(
  currentMonth: MonthString,
  direction: 1 | -1,
  state: MonthNavigationState
): MonthString {
  const nextMonth = addMonths(currentMonth, direction);
  return clampMonth(nextMonth, state.minMonth, state.maxMonth);
}

/**
 * Get all dates in a given month as an array of "YYYY-MM-DD" strings
 */
export function getDatesInMonth(monthStr: MonthString): string[] {
  const [year, month] = monthStr.split('-').map(Number);
  const daysInMonth = new Date(year, month, 0).getDate();
  const dates: string[] = [];

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month - 1, day);
    // Use local date components to avoid timezone conversion issues
    const dateStr = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    dates.push(dateStr);
  }

  return dates;
}

/**
 * Get the grid layout for a month (with leading/trailing empty days)
 * Returns a 2D array representing weeks and days, with null for empty cells
 */
export interface GridCell {
  date: string | null; // "YYYY-MM-DD" or null for padding
  isCurrentMonth: boolean;
}

export function getMonthGrid(monthStr: MonthString): GridCell[][] {
  const [year, month] = monthStr.split('-').map(Number);
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);

  // ISO 8601: Monday = column 0, Sunday = column 6
  const dayOfWeek = firstDay.getDay(); // 0 = Sunday, 1 = Monday, ...6 = Saturday
  const startingColumnIndex = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Convert to column index
  const daysInMonth = lastDay.getDate();

  const grid: GridCell[][] = [];
  let week: GridCell[] = [];

  // Add leading empty cells (to position first date in correct weekday column)
  for (let i = 0; i < startingColumnIndex; i++) {
    week.push({ date: null, isCurrentMonth: false });
  }

  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month - 1, day);
    // Use local date components to avoid timezone conversion issues
    const dateStr = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    week.push({ date: dateStr, isCurrentMonth: true });

    if (week.length === 7) {
      grid.push(week);
      week = [];
    }
  }

  // Add trailing empty cells
  while (week.length > 0 && week.length < 7) {
    week.push({ date: null, isCurrentMonth: false });
  }

  if (week.length > 0) {
    grid.push(week);
  }

  return grid;
}

/**
 * Format a MonthString for display (e.g., "2026-02" -> "February 2026")
 */
export function formatMonth(monthStr: MonthString): string {
  const date = monthStringToDate(monthStr);
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
}

/**
 * Get the difference in months between two MonthStrings
 * Returns positive if a is after b, negative if before
 */
export function monthDifference(a: MonthString, b: MonthString): number {
  const dateA = monthStringToDate(a);
  const dateB = monthStringToDate(b);
  return (dateA.getFullYear() - dateB.getFullYear()) * 12 +
         (dateA.getMonth() - dateB.getMonth());
}

/**
 * Check if a month is at the boundary (either min or max)
 */
export function isAtBoundary(
  month: MonthString,
  state: MonthNavigationState
): { isAtMin: boolean; isAtMax: boolean } {
  return {
    isAtMin: compareMonths(month, state.minMonth) === 0,
    isAtMax: compareMonths(month, state.maxMonth) === 0,
  };
}

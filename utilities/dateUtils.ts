/**
 * Date Utility Functions
 * Handles all date/time operations using device's current date and time
 * Ensures consistency across the app for date-based operations
 * 
 * KEY PRINCIPLE: All date/time operations automatically use the mobile device's 
 * current date and time. No manual timezone conversions are needed.
 */

/**
 * Get today's date in YYYY-MM-DD format using device's current date
 * Automatically uses the device's local date and time
 * @returns {string} Today's date in ISO format (YYYY-MM-DD)
 */
export const getTodayDate = (): string => {
  // Uses device's local date - automatically respects device timezone
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get current date and time with full timestamp using device's local time
 * Automatically uses device timezone - no conversion needed
 * @returns {Date} Current Date object from device (local time)
 */
export const getNow = (): Date => {
  // Returns device's local date/time automatically
  return new Date();
};

/**
 * Get current timestamp in milliseconds
 * @returns {number} Current timestamp from device
 */
export const getCurrentTimestamp = (): number => {
  return Date.now();
};

/**
 * Get current date and time as formatted string (e.g., "Jan 22, 2026 2:30 PM")
 * Uses device's local date and time
 * @returns {string} Formatted date and time
 */
export const getCurrentDateTimeString = (): string => {
  const now = new Date();
  return formatDateWithTime(now);
};

/**
 * Get the current month and year from device
 * Uses device's local date automatically
 * @returns {{ month: number; year: number }} Current month (0-11) and year from device
 */
export const getCurrentMonthYear = (): { month: number; year: number } => {
  const now = new Date();
  return {
    month: now.getMonth(),
    year: now.getFullYear(),
  };
};

/**
 * Get the current day of month from device
 * Uses device's local date automatically
 * @returns {number} Current day (1-31) from device
 */
export const getCurrentDay = (): number => {
  return new Date().getDate();
};

/**
 * Convert date to YYYY-MM-DD format
 * Uses local date components to avoid timezone conversion issues
 * @param {Date} date - Date object to convert
 * @returns {string} Date in YYYY-MM-DD format
 */
export const formatDateToString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Convert YYYY-MM-DD string to Date object
 * @param {string} dateString - Date string in YYYY-MM-DD format
 * @returns {Date} Date object
 */
export const parseStringToDate = (dateString: string): Date => {
  return new Date(dateString + 'T00:00:00Z');
};

/**
 * Get day, month, year from date string
 * @param {string} dateString - Date string in YYYY-MM-DD format
 * @returns {{ day: number; month: number; year: number }} Date components
 */
export const getDateComponents = (dateString: string): { day: number; month: number; year: number } => {
  const [year, month, day] = dateString.split('-').map(Number);
  return { day, month: month - 1, year }; // month is 0-indexed
};

/**
 * Create date from day, month (0-11), year
 * @param {number} day - Day of month (1-31)
 * @param {number} month - Month (0-11)
 * @param {number} year - Year
 * @returns {string} Date in YYYY-MM-DD format (uses local timezone, not UTC)
 */
export const createDateString = (day: number, month: number, year: number): string => {
  // Format directly to avoid UTC conversion issues
  const monthStr = String(month + 1).padStart(2, '0');
  const dayStr = String(day).padStart(2, '0');
  return `${year}-${monthStr}-${dayStr}`;
};

/**
 * Get formatted date for display (e.g., "Jan 22, 2026")
 * @param {string} dateString - Date string in YYYY-MM-DD format
 * @returns {string} Formatted date string
 */
export const formatDateForDisplay = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00Z');
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Get formatted time (e.g., "2:30 PM")
 * @param {Date} date - Date object
 * @returns {string} Formatted time string
 */
export const formatTime = (date: Date): string => {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

/**
 * Check if two dates are the same day
 * @param {string} dateString1 - Date in YYYY-MM-DD format
 * @param {string} dateString2 - Date in YYYY-MM-DD format
 * @returns {boolean} True if same day
 */
export const isSameDay = (dateString1: string, dateString2: string): boolean => {
  return dateString1 === dateString2;
};

/**
 * Check if a date is today
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @returns {boolean} True if date is today
 */
export const isToday = (dateString: string): boolean => {
  return dateString === getTodayDate();
};

/**
 * Get number of days in a month
 * @param {number} month - Month (0-11)
 * @param {number} year - Year
 * @returns {number} Number of days in month
 */
export const getDaysInMonth = (month: number, year: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

/**
 * Add days to a date
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @param {number} days - Number of days to add
 * @returns {string} New date in YYYY-MM-DD format
 */
export const addDays = (dateString: string, days: number): string => {
  const date = new Date(dateString + 'T00:00:00Z');
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

/**
 * Get difference in days between two dates
 * @param {string} dateString1 - Date in YYYY-MM-DD format
 * @param {string} dateString2 - Date in YYYY-MM-DD format
 * @returns {number} Difference in days
 */
export const getDaysDifference = (dateString1: string, dateString2: string): number => {
  const date1 = new Date(dateString1 + 'T00:00:00Z');
  const date2 = new Date(dateString2 + 'T00:00:00Z');
  const diffTime = Math.abs(date2.getTime() - date1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * Get formatted date with time (e.g., "Jan 22, 2026 2:30 PM")
 * @param {Date} date - Date object
 * @returns {string} Formatted date and time string
 */
export const formatDateWithTime = (date: Date): string => {
  const dateStr = date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${dateStr} ${timeStr}`;
};

/**
 * Get day of week name (e.g., "Monday")
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @returns {string} Day name
 */
export const getDayName = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00Z');
  return date.toLocaleDateString('en-IN', { weekday: 'long' });
};

/**
 * Get short day name (e.g., "Mon")
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @returns {string} Short day name
 */
export const getShortDayName = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00Z');
  return date.toLocaleDateString('en-IN', { weekday: 'short' });
};

/**
 * Check if date is in the past
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @returns {boolean} True if date is in the past
 */
export const isPast = (dateString: string): boolean => {
  const date = new Date(dateString + 'T00:00:00Z');
  return date < new Date();
};

/**
 * Check if date is in the future
 * @param {string} dateString - Date in YYYY-MM-DD format
 * @returns {boolean} True if date is in the future
 */
export const isFuture = (dateString: string): boolean => {
  const date = new Date(dateString + 'T00:00:00Z');
  return date > new Date();
};

/**
 * Get start of month date
 * @param {number} month - Month (0-11)
 * @param {number} year - Year
 * @returns {string} First day of month in YYYY-MM-DD format
 */
export const getStartOfMonth = (month: number, year: number): string => {
  return createDateString(1, month, year);
};

/**
 * Get end of month date
 * @param {number} month - Month (0-11)
 * @param {number} year - Year
 * @returns {string} Last day of month in YYYY-MM-DD format
 */
export const getEndOfMonth = (month: number, year: number): string => {
  const lastDay = getDaysInMonth(month, year);
  return createDateString(lastDay, month, year);
};

/**
 * Get month name (e.g., "January")
 * @param {number} month - Month (0-11)
 * @returns {string} Full month name
 */
export const getMonthName = (month: number): string => {
  const date = new Date(2026, month, 1);
  return date.toLocaleDateString('en-IN', { month: 'long' });
};

/**
 * Get short month name (e.g., "Jan")
 * @param {number} month - Month (0-11)
 * @returns {string} Short month name
 */
export const getShortMonthName = (month: number): string => {
  const date = new Date(2026, month, 1);
  return date.toLocaleDateString('en-IN', { month: 'short' });
};

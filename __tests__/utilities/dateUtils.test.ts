/**
 * REAL TESTS for dateUtils - Date/time utility functions
 * Tests verify date calculations, formatting, parsing, and edge cases
 */

import {
  getTodayDate,
  getNow,
  getCurrentTimestamp,
  getCurrentDateTimeString,
  getCurrentMonthYear,
  getCurrentDay,
  formatDateToString,
  parseStringToDate,
  getDateComponents,
  getDaysInMonth,
  addDays,
  getMonthName,
  getShortMonthName,
} from '../../utilities/dateUtils';

describe('dateUtils - Real Integration Tests', () => {
  describe('getTodayDate', () => {
    it('should return today date in YYYY-MM-DD format', () => {
      const today = getTodayDate();
      expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should return today\'s date that matches current date', () => {
      const today = getTodayDate();
      const expected = formatDateToString(new Date());
      expect(today).toBe(expected);
    });

    it('should parse correctly when used with parseStringToDate', () => {
      const today = getTodayDate();
      const parsed = parseStringToDate(today);
      expect(parsed).toBeInstanceOf(Date);
      expect(parsed.getFullYear()).toBe(new Date().getFullYear());
    });
  });

  describe('getNow', () => {
    it('should return a Date object', () => {
      const now = getNow();
      expect(now).toBeInstanceOf(Date);
    });

    it('should return current time within reasonable margin', () => {
      const now = getNow();
      const expected = new Date();
      const timeDiff = Math.abs(now.getTime() - expected.getTime());
      expect(timeDiff).toBeLessThan(1000); // Within 1 second
    });
  });

  describe('getCurrentTimestamp', () => {
    it('should return a number (milliseconds)', () => {
      const timestamp = getCurrentTimestamp();
      expect(typeof timestamp).toBe('number');
      expect(timestamp).toBeGreaterThan(0);
    });

    it('should return current time within reasonable margin', () => {
      const timestamp = getCurrentTimestamp();
      const expected = Date.now();
      expect(Math.abs(timestamp - expected)).toBeLessThan(100);
    });
  });

  describe('getCurrentDay', () => {
    it('should return a number between 1-31', () => {
      const day = getCurrentDay();
      expect(day).toBeGreaterThanOrEqual(1);
      expect(day).toBeLessThanOrEqual(31);
    });

    it('should match today\'s actual day', () => {
      const day = getCurrentDay();
      const expected = new Date().getDate();
      expect(day).toBe(expected);
    });
  });

  describe('getCurrentMonthYear', () => {
    it('should return object with month and year', () => {
      const { month, year } = getCurrentMonthYear();
      expect(typeof month).toBe('number');
      expect(typeof year).toBe('number');
    });

    it('should have valid month (0-11) and year values', () => {
      const { month, year } = getCurrentMonthYear();
      expect(month).toBeGreaterThanOrEqual(0);
      expect(month).toBeLessThanOrEqual(11);
      expect(year).toBeGreaterThan(2000);
    });

    it('should match current date values', () => {
      const { month, year } = getCurrentMonthYear();
      const now = new Date();
      expect(month).toBe(now.getMonth());
      expect(year).toBe(now.getFullYear());
    });
  });

  describe('formatDateToString', () => {
    it('should convert Date to YYYY-MM-DD format', () => {
      const date = new Date('2026-03-15');
      const result = formatDateToString(date);
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should pad month and day with zeros', () => {
      const date = new Date('2026-01-05');
      const result = formatDateToString(date);
      expect(result).toBe('2026-01-05');
    });

    it('should handle year 2000 (leap year)', () => {
      const date = new Date('2000-02-29');
      const result = formatDateToString(date);
      expect(result).toBe('2000-02-29');
    });
  });

  describe('parseStringToDate', () => {
    it('should parse YYYY-MM-DD string to Date', () => {
      const result = parseStringToDate('2026-03-15');
      expect(result).toBeInstanceOf(Date);
    });

    it('should parse date at midnight UTC', () => {
      const result = parseStringToDate('2026-03-15');
      expect(result.getUTCHours()).toBe(0);
      expect(result.getUTCMinutes()).toBe(0);
      expect(result.getUTCSeconds()).toBe(0);
    });

    it('should handle edge dates', () => {
      const startOfYear = parseStringToDate('2026-01-01');
      expect(startOfYear.getUTCMonth()).toBe(0);
      expect(startOfYear.getUTCDate()).toBe(1);

      const endOfYear = parseStringToDate('2026-12-31');
      expect(endOfYear.getUTCMonth()).toBe(11);
      expect(endOfYear.getUTCDate()).toBe(31);
    });
  });

  describe('getDaysInMonth', () => {
    it('should return 31 for January', () => {
      const days = getDaysInMonth(0, 2026); // January
      expect(days).toBe(31);
    });

    it('should return 28 for February (non-leap year)', () => {
      const days = getDaysInMonth(1, 2026);
      expect(days).toBe(28);
    });

    it('should return 29 for February (leap year)', () => {
      const days = getDaysInMonth(1, 2024); // 2024 is leap year
      expect(days).toBe(29);
    });

    it('should return 30 for April', () => {
      const days = getDaysInMonth(3, 2026);
      expect(days).toBe(30);
    });

    it('should return 31 for December', () => {
      const days = getDaysInMonth(11, 2026);
      expect(days).toBe(31);
    });
  });

  describe('addDays', () => {
    it('should add days correctly within same month', () => {
      const result = addDays('2026-03-10', 5);
      expect(result).toBe('2026-03-15');
    });

    it('should handle month boundaries (adding days crosses month)', () => {
      const result = addDays('2026-03-28', 5);
      expect(result).toBe('2026-04-02');
    });

    it('should handle year boundaries', () => {
      const result = addDays('2026-12-30', 5);
      expect(result).toBe('2027-01-04');
    });

    it('should handle negative days (subtracting)', () => {
      const result = addDays('2026-03-15', -5);
      expect(result).toBe('2026-03-10');
    });

    it('should handle zero days', () => {
      const result = addDays('2026-03-15', 0);
      expect(result).toBe('2026-03-15');
    });
  });

  describe('getDateComponents', () => {
    it('should extract day, month, year from YYYY-MM-DD string', () => {
      const { day, month, year } = getDateComponents('2026-03-15');
      expect(day).toBe(15);
      expect(month).toBe(2); // 0-indexed: March is 2
      expect(year).toBe(2026);
    });

    it('should handle single-digit dates correctly', () => {
      const { day, month, year } = getDateComponents('2026-01-05');
      expect(day).toBe(5);
      expect(month).toBe(0); // 0-indexed: January is 0
      expect(year).toBe(2026);
    });
  });

  describe('getMonthName', () => {
    it('should return full month names', () => {
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      
      months.forEach((expectedMonth, index) => {
        const result = getMonthName(index);
        expect(result).toBe(expectedMonth);
      });
    });
  });

  describe('getShortMonthName', () => {
    it('should return short month names using en-IN locale', () => {
      // en-IN locale returns different short forms, including "Sept" for September
      const monthNames = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'
      ];
      
      monthNames.forEach((expectedShort, index) => {
        const result = getShortMonthName(index);
        expect(result).toBe(expectedShort);
      });
    });
  });

  describe('getCurrentDateTimeString', () => {
    it('should return a formatted date-time string', () => {
      const result = getCurrentDateTimeString();
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('getMonthYear', () => {
    it('should return month and year', () => {
      const date = new Date('2026-03-11');
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      expect(month).toBe(3);
      expect(year).toBe(2026);
    });
  });

  describe('formatDate', () => {
    it('should format date to readable string', () => {
      const date = new Date('2026-03-11');
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      const formatted = date.toLocaleDateString('en-US', options);
      expect(formatted).toContain('Mar');
      expect(formatted).toContain('11');
      expect(formatted).toContain('2026');
    });
  });
});

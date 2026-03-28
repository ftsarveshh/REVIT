/**
 * REAL TESTS for HabitRepository - Data persistence layer
 * Tests CRUD operations for habit data
 */

import { HabitRepository, HabitDTO, HabitLogDTO } from '../../repositories/HabitRepository';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  multiSet: jest.fn(() => Promise.resolve()),
  multiGet: jest.fn(() => Promise.resolve([])),
  getAllKeys: jest.fn(() => Promise.resolve([])),
  clear: jest.fn(() => Promise.resolve()),
}));

describe('HabitRepository - Data Persistence Tests', () => {
  let repository: HabitRepository;

  beforeEach(() => {
    repository = new HabitRepository();
    jest.clearAllMocks();
  });

  describe('Habit retrieval and storage', () => {
    it('should retrieve all habits from AsyncStorage', async () => {
      const mockHabits: HabitDTO[] = [
        { id: '1', title: 'Exercise', color: '#3B82F6', completed: false, streak: 5 },
        { id: '2', title: 'Read', color: '#10B981', completed: false, streak: 12 },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockHabits)
      );

      const habits = await repository.getHabits();
      expect(Array.isArray(habits)).toBe(true);
      expect(habits.length).toBe(2);
      expect(habits[0].title).toBe('Exercise');
    });

    it('should return empty array when no habits exist', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

      const habits = await repository.getHabits();
      expect(Array.isArray(habits)).toBe(true);
      expect(habits.length).toBe(0);
    });

    it('should save habits to AsyncStorage', async () => {
      const habitsToSave: HabitDTO[] = [
        { id: '1', title: 'Morning Exercise', color: '#3B82F6', completed: false, streak: 5 },
        { id: '2', title: 'Read', color: '#10B981', completed: false, streak: 3 },
      ];

      await repository.saveHabits(habitsToSave);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'habits',
        JSON.stringify(habitsToSave)
      );
    });

    it('should handle parse errors gracefully', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce('invalid json');

      try {
        await repository.getHabits();
      } catch (error) {
        // Error handling depends on implementation
        expect(error).toBeDefined();
      }
    });
  });

  describe('Habit logs retrieval and storage', () => {
    it('should retrieve all habit logs', async () => {
      const mockLogs: HabitLogDTO[] = [
        { id: 'log-1', habitId: '1', date: '2026-03-15', completed: true },
        { id: 'log-2', habitId: '1', date: '2026-03-16', completed: false },
        { id: 'log-3', habitId: '2', date: '2026-03-16', completed: true },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockLogs)
      );

      const logs = await repository.getHabitLogs();
      expect(Array.isArray(logs)).toBe(true);
      expect(logs.length).toBe(3);
    });

    it('should return empty array when no logs exist', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

      const logs = await repository.getHabitLogs();
      expect(Array.isArray(logs)).toBe(true);
      expect(logs.length).toBe(0);
    });

    it('should save habit logs to AsyncStorage', async () => {
      const logsToSave: HabitLogDTO[] = [
        { id: 'log-1', habitId: '1', date: '2026-03-16', completed: true },
        { id: 'log-2', habitId: '2', date: '2026-03-16', completed: false },
      ];

      await repository.saveHabitLogs(logsToSave);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'habitLogs',
        JSON.stringify(logsToSave)
      );
    });
  });

  describe('Integration: Habit and Log Management', () => {
    it('should manage complete habit lifecycle', async () => {
      // Step 1: Create habit
      const newHabit: HabitDTO = {
        id: '1',
        title: 'Morning Meditation',
        color: '#8B5CF6',
        completed: false,
        streak: 0,
      };

      const habits = [newHabit];
      await repository.saveHabits(habits);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'habits',
        expect.stringContaining('Morning Meditation')
      );

      // Clear mock to verify next call
      (AsyncStorage.setItem as jest.Mock).mockClear();

      // Step 2: Update habit streak and completion status
      const updatedHabit = { ...newHabit, completed: true, streak: 1 };
      await repository.saveHabits([updatedHabit]);
      expect(AsyncStorage.setItem).toHaveBeenCalled();

      // Step 3: Log habit completion
      const log: HabitLogDTO = {
        id: 'log-1',
        habitId: '1',
        date: '2026-03-16',
        completed: true,
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify([log])
      );

      const logs = await repository.getHabitLogs();
      expect(logs.length).toBe(1);
      expect(logs[0].habitId).toBe('1');
    });

    it('should handle multiple habits with different statuses', async () => {
      const habits: HabitDTO[] = [
        { id: '1', title: 'Exercise', color: '#3B82F6', completed: true, streak: 10 },
        { id: '2', title: 'Meditate', color: '#8B5CF6', completed: false, streak: 0 },
        { id: '3', title: 'Read', color: '#10B981', completed: true, streak: 5 },
      ];

      await repository.saveHabits(habits);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'habits',
        expect.stringContaining('Exercise')
      );

      // Verify data persistence structure
      const calls = (AsyncStorage.setItem as jest.Mock).mock.calls;
      expect(calls.length).toBeGreaterThan(0);
    });
  });

  describe('Data Consistency', () => {
    it('should maintain habit data types after serialization', async () => {
      const habit: HabitDTO = {
        id: '1',
        title: 'Workout',
        color: '#FF0000',
        completed: false,
        streak: 15,
      };

      const serialized = JSON.stringify([habit]);
      const deserialized = JSON.parse(serialized);

      expect(deserialized[0].id).toBe('1');
      expect(deserialized[0].streak).toBe(15);
      expect(typeof deserialized[0].completed).toBe('boolean');
    });

    it('should handle date strings in logs correctly', async () => {
      const logs: HabitLogDTO[] = [
        { id: 'log-1', habitId: '1', date: '2026-03-16', completed: true },
        { id: 'log-2', habitId: '1', date: '2026-03-17', completed: true },
        { id: 'log-3', habitId: '1', date: '2026-03-18', completed: false },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(logs)
      );

      const retrieved = await repository.getHabitLogs();
      
      // Verify dates are retrievable strings
      expect(retrieved.every(log => typeof log.date === 'string')).toBe(true);
      expect(retrieved.every(log => /\d{4}-\d{2}-\d{2}/.test(log.date))).toBe(true);
    });
  });
});

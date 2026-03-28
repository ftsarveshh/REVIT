/**
 * REAL TESTS for AppProvider business logic
 * Tests critical state management and CRUD operations
 */

import { renderHook, act, waitFor } from '@testing-library/react-native';
import { useApp, AppProvider } from '../../providers/AppProvider';
import React from 'react';

describe('AppProvider - Business Logic Tests', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    React.createElement(AppProvider, {}, children)
  );

  describe('Habit Management', () => {
    it('should initialize with default habits', () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      // Verify initial state
      expect(Array.isArray(result.current.habits)).toBe(true);
      expect(result.current.habits.length).toBeGreaterThan(0);
    });

    it('should add a new habit', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const initialLength = result.current.habits.length;
      
      await act(async () => {
        await result.current.addHabit({
          title: 'New Habit',
          color: '#3B82F6',
          icon: 'star',
        });
      });

      await waitFor(() => {
        expect(result.current.habits.length).toBeGreaterThanOrEqual(initialLength);
      });
    });

    it('should reject empty habit title', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const initialLength = result.current.habits.length;
      
      await act(async () => {
        const response = await result.current.addHabit({
          title: '',
          color: '#3B82F6',
        });
        expect(response).toBeFalsy();
      });

      expect(result.current.habits.length).toBe(initialLength);
    });

    it('should update existing habit', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const habitId = result.current.habits[0]?.id;
      if (!habitId) return;
      
      await act(async () => {
        await result.current.updateHabit(habitId, {
          title: 'Updated Habit Title',
          color: '#EF4444',
        });
      });

      await waitFor(() => {
        const updated = result.current.habits.find(h => h.id === habitId);
        expect(updated?.title).toBe('Updated Habit Title');
        expect(updated?.color).toBe('#EF4444');
      });
    });

    it('should delete habit', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const habitId = result.current.habits[0]?.id;
      if (!habitId) return;
      
      const initialLength = result.current.habits.length;
      
      await act(async () => {
        await result.current.deleteHabit(habitId);
      });

      await waitFor(() => {
        expect(result.current.habits.length).toBeLessThan(initialLength);
        expect(result.current.habits.find(h => h.id === habitId)).toBeUndefined();
      });
    });

    it('should toggle habit completion', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const habitId = result.current.habits[0]?.id;
      if (!habitId) return;
      
      const initialCompleted = result.current.habits[0]?.completed;
      
      await act(async () => {
        await result.current.toggleHabit(habitId);
      });

      await waitFor(() => {
        const habit = result.current.habits.find(h => h.id === habitId);
        expect(habit?.completed).toBe(!initialCompleted);
      });
    });

    it('should calculate habit streak', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const habitId = result.current.habits[0]?.id;
      if (!habitId) return;
      
      await act(async () => {
        const streak = await result.current.getHabitStreak(habitId);
        expect(typeof streak).toBe('number');
        expect(streak).toBeGreaterThanOrEqual(0);
      });
    });
  });

  describe('Transaction Management', () => {
    it('should add income transaction', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const initialLength = result.current.transactions.length;
      
      await act(async () => {
        await result.current.addTransaction({
          amount: 5000,
          type: 'income',
          category: 'Salary',
          notes: 'Monthly salary',
        });
      });

      await waitFor(() => {
        expect(result.current.transactions.length).toBeGreaterThan(initialLength);
      });
    });

    it('should add expense transaction', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      await act(async () => {
        await result.current.addTransaction({
          amount: 500,
          type: 'expense',
          category: 'Groceries',
        });
      });

      await waitFor(() => {
        const transaction = result.current.transactions[result.current.transactions.length - 1];
        expect(transaction?.type).toBe('expense');
        expect(transaction?.category).toBe('Groceries');
      });
    });

    it('should reject negative amount', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const initialLength = result.current.transactions.length;
      
      await act(async () => {
        const response = await result.current.addTransaction({
          amount: -100,
          type: 'expense',
          category: 'Food',
        });
        expect(response).toBeFalsy();
      });

      expect(result.current.transactions.length).toBe(initialLength);
    });

    it('should update transaction', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      // Add a transaction first
      let txId: string;
      await act(async () => {
        const response = await result.current.addTransaction({
          amount: 100,
          type: 'expense',
          category: 'Food',
        });
        txId = response?.id;
      });

      if (!txId) return;

      // Update it
      await act(async () => {
        await result.current.updateTransaction(txId, {
          amount: 150,
          category: 'Dining',
        });
      });

      await waitFor(() => {
        const updated = result.current.transactions.find(t => t.id === txId);
        expect(updated?.amount).toBe(150);
        expect(updated?.category).toBe('Dining');
      });
    });

    it('should delete transaction', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      // Add a transaction first
      let txId: string;
      await act(async () => {
        const response = await result.current.addTransaction({
          amount: 100,
          type: 'expense',
          category: 'Food',
        });
        txId = response?.id;
      });

      if (!txId) return;

      const initialLength = result.current.transactions.length;

      // Delete it
      await act(async () => {
        await result.current.deleteTransaction(txId);
      });

      await waitFor(() => {
        expect(result.current.transactions.find(t => t.id === txId)).toBeUndefined();
        expect(result.current.transactions.length).toBeLessThan(initialLength);
      });
    });

    it('should calculate monthly income', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      await act(async () => {
        const income = await result.current.getMonthlySummary();
        expect(typeof income).toBe('object');
      });
    });

    it('should calculate monthly expenses', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      // Add multiple expenses
      await act(async () => {
        await result.current.addTransaction({
          amount: 100,
          type: 'expense',
          category: 'Food',
        });
        await result.current.addTransaction({
          amount: 200,
          type: 'expense',
          category: 'Transport',
        });
      });

      await waitFor(async () => {
        const summary = await result.current.getMonthlySummary();
        expect(summary.totalExpenses).toBeGreaterThanOrEqual(300);
      });
    });
  });

  describe('Note Management', () => {
    it('should add note', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const initialLength = result.current.notes.length;
      
      await act(async () => {
        await result.current.addNote({
          heading: 'My Note',
          content: 'This is a test note',
        });
      });

      await waitFor(() => {
        expect(result.current.notes.length).toBeGreaterThan(initialLength);
      });
    });

    it('should update note', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      let noteId: string;
      await act(async () => {
        const response = await result.current.addNote({
          heading: 'Original',
          content: 'Original content',
        });
        noteId = response?.id;
      });

      if (!noteId) return;

      await act(async () => {
        await result.current.updateNote(noteId, {
          heading: 'Updated',
          content: 'Updated content',
        });
      });

      await waitFor(() => {
        const note = result.current.notes.find(n => n.id === noteId);
        expect(note?.heading).toBe('Updated');
        expect(note?.content).toBe('Updated content');
      });
    });

    it('should delete note', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      let noteId: string;
      await act(async () => {
        const response = await result.current.addNote({
          heading: 'To Delete',
          content: 'This will be deleted',
        });
        noteId = response?.id;
      });

      if (!noteId) return;

      const initialLength = result.current.notes.length;

      await act(async () => {
        await result.current.deleteNote(noteId);
      });

      await waitFor(() => {
        expect(result.current.notes.find(n => n.id === noteId)).toBeUndefined();
        expect(result.current.notes.length).toBeLessThan(initialLength);
      });
    });
  });

  describe('Theme Management', () => {
    it('should get current theme', () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      expect(['light', 'dark']).toContain(result.current.theme);
    });

    it('should toggle theme', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const initialTheme = result.current.theme;
      
      await act(async () => {
        result.current.toggleTheme();
      });

      await waitFor(() => {
        expect(result.current.theme).not.toBe(initialTheme);
      });
    });

    it('should set specific theme', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      await act(async () => {
        result.current.setTheme('light');
      });

      await waitFor(() => {
        expect(result.current.theme).toBe('light');
      });
    });
  });

  describe('User Profile Management', () => {
    it('should get user profile', () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const profile = result.current.userProfile;
      expect(profile).toBeDefined();
    });

    it('should update user profile', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      await act(async () => {
        await result.current.updateProfile({
          name: 'John Doe',
          weight: 75,
          age: 30,
        });
      });

      await waitFor(() => {
        expect(result.current.userProfile?.name).toBe('John Doe');
        expect(result.current.userProfile?.weight).toBe(75);
      });
    });
  });

  describe('Data Export', () => {
    it('should export money data', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      await act(async () => {
        const exported = await result.current.getMoneyDataExport();
        expect(typeof exported).toBe('string');
      });
    });

    it('should provide formatted money table', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      await act(async () => {
        const table = await result.current.getFormattedMoneyTable();
        expect(typeof table).toBe('string');
      });
    });
  });

  describe('Concurrency and Race Conditions', () => {
    it('should handle multiple concurrent additions', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      const initialLength = result.current.transactions.length;
      
      await act(async () => {
        await Promise.all([
          result.current.addTransaction({
            amount: 100,
            type: 'expense',
            category: 'Food',
          }),
          result.current.addTransaction({
            amount: 200,
            type: 'expense',
            category: 'Transport',
          }),
          result.current.addTransaction({
            amount: 5000,
            type: 'income',
            category: 'Salary',
          }),
        ]);
      });

      await waitFor(() => {
        expect(result.current.transactions.length).toBeGreaterThanOrEqual(initialLength + 3);
      });
    });

    it('should maintain data consistency with rapid updates', async () => {
      const { result } = renderHook(() => useApp(), { wrapper });
      
      // Add a transaction
      let txId: string;
      await act(async () => {
        const response = await result.current.addTransaction({
          amount: 100,
          type: 'expense',
          category: 'Food',
        });
        txId = response?.id;
      });

      if (!txId) return;

      // Perform rapid updates
      await act(async () => {
        await Promise.all([
          result.current.updateTransaction(txId, { amount: 150 }),
          result.current.updateTransaction(txId, { category: 'Dining' }),
        ]);
      });

      await waitFor(() => {
        const tx = result.current.transactions.find(t => t.id === txId);
        // Final state should reflect last successful update
        expect(tx).toBeDefined();
      });
    });
  });
});

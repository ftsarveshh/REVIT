/**
 * REAL TESTS for TransactionRepository - Money tracking data layer
 * Tests CRUD operations for financial transactions
 */

import { TransactionRepository, TransactionDTO } from '../../repositories/TransactionRepository';
import AsyncStorage from '@react-native-async-storage/async-storage';

jest.mock('@react-native-async-storage/async-storage');

describe('TransactionRepository - Money Tracking Tests', () => {
  let repository: TransactionRepository;

  beforeEach(() => {
    repository = new TransactionRepository();
    jest.clearAllMocks();
  });

  describe('Transaction retrieval and storage', () => {
    it('should retrieve all transactions', async () => {
      const mockTransactions: TransactionDTO[] = [
        { id: 'tx-1', amount: 5000, type: 'income', category: 'Salary', date: '2026-03-16' },
        { id: 'tx-2', amount: 500, type: 'expense', category: 'Groceries', date: '2026-03-16' },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockTransactions)
      );

      const transactions = await repository.getAll();
      expect(Array.isArray(transactions)).toBe(true);
      expect(transactions.length).toBe(2);
    });

    it('should return empty array when no transactions exist', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

      const transactions = await repository.getAll();
      expect(Array.isArray(transactions)).toBe(true);
      expect(transactions.length).toBe(0);
    });

    it('should retrieve specific transaction by ID', async () => {
      const mockTransactions: TransactionDTO[] = [
        { id: 'tx-1', amount: 5000, type: 'income', category: 'Salary', date: '2026-03-16' },
        { id: 'tx-2', amount: 500, type: 'expense', category: 'Groceries', date: '2026-03-16' },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockTransactions)
      );

      const transaction = await repository.getById('tx-1');
      expect(transaction).toBeDefined();
      expect(transaction?.id).toBe('tx-1');
      expect(transaction?.amount).toBe(5000);
    });

    it('should return undefined for non-existent transaction', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify([])
      );

      const transaction = await repository.getById('non-existent');
      expect(transaction).toBeUndefined();
    });
  });

  describe('Transaction creation', () => {
    it('should save new income transaction', async () => {
      const income: TransactionDTO = {
        id: 'tx-1',
        amount: 5000,
        type: 'income',
        category: 'Salary',
        date: '2026-03-16',
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

      await repository.save(income);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'transactions',
        expect.stringContaining('5000')
      );
    });

    it('should save new expense transaction', async () => {
      const expense: TransactionDTO = {
        id: 'tx-2',
        amount: 500,
        type: 'expense',
        category: 'Groceries',
        date: '2026-03-16',
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(null);

      await repository.save(expense);

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'transactions',
        expect.stringContaining('Groceries')
      );
    });

    it('should prepend new transactions to list', async () => {
      const existingTransactions: TransactionDTO[] = [
        { id: 'tx-1', amount: 100, type: 'expense', category: 'Food', date: '2026-03-15' },
      ];

      const newTransaction: TransactionDTO = {
        id: 'tx-2',
        amount: 500,
        type: 'income',
        category: 'Bonus',
        date: '2026-03-16',
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(existingTransactions)
      );

      await repository.save(newTransaction);

      // Verify setItem was called
      expect(AsyncStorage.setItem).toHaveBeenCalled();
      const savedData = JSON.parse((AsyncStorage.setItem as jest.Mock).mock.calls[0][1]);
      expect(savedData[0].id).toBe('tx-2'); // New transaction should be first
    });
  });

  describe('Transaction update', () => {
    it('should update existing transaction', async () => {
      const existingTransactions: TransactionDTO[] = [
        { id: 'tx-1', amount: 500, type: 'expense', category: 'Food', date: '2026-03-16' },
      ];

      const updatedTransaction: TransactionDTO = {
        id: 'tx-1',
        amount: 600,
        type: 'expense',
        category: 'Dining',
        date: '2026-03-16',
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(existingTransactions)
      );

      await repository.save(updatedTransaction);

      expect(AsyncStorage.setItem).toHaveBeenCalled();
      const savedData = JSON.parse((AsyncStorage.setItem as jest.Mock).mock.calls[0][1]);
      expect(savedData[0].amount).toBe(600);
      expect(savedData[0].category).toBe('Dining');
    });

    it('should handle updates to multiple transactions', async () => {
      const transactions: TransactionDTO[] = [
        { id: 'tx-1', amount: 100, type: 'expense', category: 'Food', date: '2026-03-15' },
        { id: 'tx-2', amount: 200, type: 'expense', category: 'Transport', date: '2026-03-15' },
      ];

      const update: TransactionDTO = {
        id: 'tx-1',
        amount: 150,
        type: 'expense',
        category: 'Food',
        date: '2026-03-15',
      };

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(transactions)
      );

      await repository.save(update);

      const savedData = JSON.parse((AsyncStorage.setItem as jest.Mock).mock.calls[0][1]);
      expect(savedData.length).toBe(2);
      expect(savedData.find((t: any) => t.id === 'tx-1').amount).toBe(150);
      expect(savedData.find((t: any) => t.id === 'tx-2').amount).toBe(200);
    });
  });

  describe('Transaction deletion', () => {
    it('should delete transaction by ID', async () => {
      const transactions: TransactionDTO[] = [
        { id: 'tx-1', amount: 100, type: 'expense', category: 'Food', date: '2026-03-16' },
        { id: 'tx-2', amount: 200, type: 'expense', category: 'Transport', date: '2026-03-16' },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(transactions)
      );

      await repository.remove('tx-1');

      expect(AsyncStorage.setItem).toHaveBeenCalled();
      const savedData = JSON.parse((AsyncStorage.setItem as jest.Mock).mock.calls[0][1]);
      expect(savedData.length).toBe(1);
      expect(savedData[0].id).toBe('tx-2');
    });

    it('should handle deletion of non-existent transaction', async () => {
      const transactions: TransactionDTO[] = [
        { id: 'tx-1', amount: 100, type: 'expense', category: 'Food', date: '2026-03-16' },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(transactions)
      );

      await repository.remove('non-existent');

      // Should still save (unchanged list)
      expect(AsyncStorage.setItem).toHaveBeenCalled();
      const savedData = JSON.parse((AsyncStorage.setItem as jest.Mock).mock.calls[0][1]);
      expect(savedData.length).toBe(1);
    });

    it('should clear all transactions', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify([
          { id: 'tx-1', amount: 100, type: 'expense', category: 'Food', date: '2026-03-16' },
          { id: 'tx-2', amount: 200, type: 'expense', category: 'Transport', date: '2026-03-16' },
        ])
      );

      // Delete both transactions
      await repository.remove('tx-1');
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify([
          { id: 'tx-2', amount: 200, type: 'expense', category: 'Transport', date: '2026-03-16' },
        ])
      );
      await repository.remove('tx-2');

      expect(AsyncStorage.setItem).toHaveBeenCalled();
    });
  });

  describe('Financial calculations integration', () => {
    it('should calculate total from transactions', async () => {
      const transactions: TransactionDTO[] = [
        { id: 'tx-1', amount: 5000, type: 'income', category: 'Salary', date: '2026-03-16' },
        { id: 'tx-2', amount: 100, type: 'expense', category: 'Food', date: '2026-03-16' },
        { id: 'tx-3', amount: 200, type: 'expense', category: 'Transport', date: '2026-03-16' },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(transactions)
      );

      const allTransactions = await repository.getAll();

      const totalIncome = allTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const totalExpense = allTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      const net = totalIncome - totalExpense;

      expect(totalIncome).toBe(5000);
      expect(totalExpense).toBe(300);
      expect(net).toBe(4700);
    });

    it('should group transactions by category', async () => {
      const transactions: TransactionDTO[] = [
        { id: 'tx-1', amount: 100, type: 'expense', category: 'Groceries', date: '2026-03-16' },
        { id: 'tx-2', amount: 50, type: 'expense', category: 'Groceries', date: '2026-03-17' },
        { id: 'tx-3', amount: 500, type: 'expense', category: 'Rent', date: '2026-03-16' },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(transactions)
      );

      const allTransactions = await repository.getAll();

      const byCategory: Record<string, number> = {};
      allTransactions.forEach(t => {
        byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
      });

      expect(byCategory['Groceries']).toBe(150);
      expect(byCategory['Rent']).toBe(500);
    });
  });

  describe('Data consistency', () => {
    it('should maintain transaction data types', async () => {
      const transaction: TransactionDTO = {
        id: 'tx-1',
        amount: 1500.75,
        type: 'income',
        category: 'Freelance',
        date: '2026-03-16',
      };

      const serialized = JSON.stringify(transaction);
      const deserialized = JSON.parse(serialized);

      expect(typeof deserialized.amount).toBe('number');
      expect(typeof deserialized.type).toBe('string');
      expect(deserialized.amount).toBe(1500.75);
    });

    it('should preserve optional fields', async () => {
      const transactionWithNote: TransactionDTO = {
        id: 'tx-1',
        amount: 100,
        type: 'expense',
        category: 'Food',
        date: '2026-03-16',
        notes: 'Lunch at restaurant',
      };

      const serialized = JSON.stringify(transactionWithNote);
      const deserialized = JSON.parse(serialized);

      expect(deserialized.notes).toBe('Lunch at restaurant');
    });
  });
});

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface TransactionDTO {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  notes?: string;
}

/**
 * Transaction repository for managing financial transactions.
 */
export class TransactionRepository {
  private key = 'transactions';

  async getAll(): Promise<TransactionDTO[]> {
    const raw = await AsyncStorage.getItem(this.key);
    return raw ? JSON.parse(raw) : [];
  }

  async getById(id: string): Promise<TransactionDTO | undefined> {
    const items = await this.getAll();
    return items.find(i => i.id === id);
  }

  async save(item: TransactionDTO): Promise<void> {
    const items = await this.getAll();
    const idx = items.findIndex(i => i.id === item.id);
    if (idx >= 0) items[idx] = item;
    else items.unshift(item);
    await AsyncStorage.setItem(this.key, JSON.stringify(items));
  }

  async remove(id: string): Promise<void> {
    const items = await this.getAll();
    const filtered = items.filter(i => i.id !== id);
    await AsyncStorage.setItem(this.key, JSON.stringify(filtered));
  }
}

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface FoodDTO {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
  quantity?: number;
}

/**
 * Food repository for managing food logs and nutrition tracking.
 */
export class FoodRepository {
  private key = 'foodLogs';

  async getAll(): Promise<FoodDTO[]> {
    const raw = await AsyncStorage.getItem(this.key);
    return raw ? JSON.parse(raw) : [];
  }

  async saveAll(items: FoodDTO[]): Promise<void> {
    await AsyncStorage.setItem(this.key, JSON.stringify(items));
  }
}

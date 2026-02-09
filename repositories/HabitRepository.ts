import AsyncStorage from '@react-native-async-storage/async-storage';

export interface HabitDTO {
  id: string;
  title: string;
  color: string;
  completed: boolean;
  streak: number;
}

export interface HabitLogDTO {
  id: string;
  habitId: string;
  date: string; // yyyy-mm-dd
  completed: boolean;
}

/**
 * Habit repository for managing habits and logs.
 */
export class HabitRepository {
  private habitsKey = 'habits';
  private habitLogsKey = 'habitLogs';

  async getHabits(): Promise<HabitDTO[]> {
    const raw = await AsyncStorage.getItem(this.habitsKey);
    return raw ? JSON.parse(raw) : [];
  }

  async saveHabits(habits: HabitDTO[]): Promise<void> {
    await AsyncStorage.setItem(this.habitsKey, JSON.stringify(habits));
  }

  async getHabitLogs(): Promise<HabitLogDTO[]> {
    const raw = await AsyncStorage.getItem(this.habitLogsKey);
    return raw ? JSON.parse(raw) : [];
  }

  async saveHabitLogs(logs: HabitLogDTO[]): Promise<void> {
    await AsyncStorage.setItem(this.habitLogsKey, JSON.stringify(logs));
  }
}

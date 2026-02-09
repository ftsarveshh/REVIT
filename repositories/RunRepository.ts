import AsyncStorage from '@react-native-async-storage/async-storage';

export interface RunSessionDTO {
  id: string;
  distance: number;
  steps: number;
  calories: number;
  duration: number;
  date: string;
  gpsCoordinates?: { lat: number; lng: number }[];
}

/**
 * In-memory + AsyncStorage repository for runs.
 */
export class RunRepository {
  private key = 'runSessions';

  async getAll(): Promise<RunSessionDTO[]> {
    const raw = await AsyncStorage.getItem(this.key);
    return raw ? JSON.parse(raw) : [];
  }

  async getById(id: string): Promise<RunSessionDTO | undefined> {
    const items = await this.getAll();
    return items.find(i => i.id === id);
  }

  async save(item: RunSessionDTO): Promise<void> {
    const items = await this.getAll();
    const filtered = items.filter(i => i.id !== item.id);
    filtered.unshift(item);
    await AsyncStorage.setItem(this.key, JSON.stringify(filtered));
  }

  async remove(id: string): Promise<void> {
    const items = await this.getAll();
    const filtered = items.filter(i => i.id !== id);
    await AsyncStorage.setItem(this.key, JSON.stringify(filtered));
  }
}

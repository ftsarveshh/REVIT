import AsyncStorage from '@react-native-async-storage/async-storage';

export interface WeightProgressEntry {
  id: string;
  weight: number;
  bmi: number;
  date: string; // ISO date string
  notes?: string;
}

export interface WeightProgressDTO extends WeightProgressEntry {}

/**
 * Weight progress repository for tracking weight and BMI history over time.
 * Enables users to visualize their progress in terms of weight gain/loss and BMI changes.
 */
export class WeightProgressRepository {
  private key = 'weightProgress';

  /**
   * Get all weight progress entries
   */
  async getAll(): Promise<WeightProgressEntry[]> {
    try {
      const raw = await AsyncStorage.getItem(this.key);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.error('Error fetching weight progress:', error);
      return [];
    }
  }

  /**
   * Get progress entries for a specific date range
   */
  async getByDateRange(startDate: Date, endDate: Date): Promise<WeightProgressEntry[]> {
    const all = await this.getAll();
    const start = startDate.getTime();
    const end = endDate.getTime();

    return all.filter(entry => {
      const entryTime = new Date(entry.date).getTime();
      return entryTime >= start && entryTime <= end;
    });
  }

  /**
   * Get the latest weight progress entry
   */
  async getLatest(): Promise<WeightProgressEntry | null> {
    const all = await this.getAll();
    if (all.length === 0) return null;
    return all[all.length - 1];
  }

  /**
   * Add a new weight progress entry
   */
  async add(entry: Omit<WeightProgressEntry, 'id'>): Promise<WeightProgressEntry> {
    const all = await this.getAll();
    const newEntry: WeightProgressEntry = {
      ...entry,
      id: `wp_${Date.now()}`,
    };
    all.push(newEntry);
    await AsyncStorage.setItem(this.key, JSON.stringify(all));
    return newEntry;
  }

  /**
   * Update an existing weight progress entry
   */
  async update(id: string, entry: Partial<WeightProgressEntry>): Promise<void> {
    const all = await this.getAll();
    const index = all.findIndex(e => e.id === id);
    if (index !== -1) {
      all[index] = { ...all[index], ...entry };
      await AsyncStorage.setItem(this.key, JSON.stringify(all));
    }
  }

  /**
   * Delete a weight progress entry
   */
  async delete(id: string): Promise<void> {
    const all = await this.getAll();
    const filtered = all.filter(e => e.id !== id);
    await AsyncStorage.setItem(this.key, JSON.stringify(filtered));
  }

  /**
   * Calculate progress statistics
   */
  async getProgressStats(): Promise<{
    totalChange: number;
    totalChangePercentage: number;
    bmiChange: number;
    currentWeight: number;
    startingWeight: number;
    currentBMI: number;
    startingBMI: number;
  } | null> {
    const all = await this.getAll();
    if (all.length < 2) return null;

    const first = all[0];
    const last = all[all.length - 1];

    return {
      totalChange: last.weight - first.weight,
      totalChangePercentage: ((last.weight - first.weight) / first.weight) * 100,
      bmiChange: last.bmi - first.bmi,
      currentWeight: last.weight,
      startingWeight: first.weight,
      currentBMI: last.bmi,
      startingBMI: first.bmi,
    };
  }

  /**
   * Save multiple weight progress entries (for bulk operations)
   */
  async saveAll(entries: WeightProgressEntry[]): Promise<void> {
    await AsyncStorage.setItem(this.key, JSON.stringify(entries));
  }
}

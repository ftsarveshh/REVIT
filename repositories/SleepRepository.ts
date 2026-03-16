import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SleepSessionDTO {
  id: string;
  date: string;
  bedTime: string; // HH:MM format
  wakeTime: string; // HH:MM format
  duration: number; // minutes
  quality: number; // 1-5 scale
  notes?: string;
}

// Mock data for initial population
const INITIAL_SLEEP_DATA: SleepSessionDTO[] = [
  {
    id: '1',
    date: '2026-01-17',
    bedTime: '23:30',
    wakeTime: '07:15',
    duration: 465,
    quality: 4,
    notes: 'Good sleep, felt refreshed',
  },
  {
    id: '2',
    date: '2026-01-16',
    bedTime: '23:00',
    wakeTime: '06:45',
    duration: 465,
    quality: 4,
    notes: '',
  },
  {
    id: '3',
    date: '2026-01-15',
    bedTime: '00:15',
    wakeTime: '07:30',
    duration: 435,
    quality: 3,
    notes: 'Late night, woke up twice',
  },
  {
    id: '4',
    date: '2026-01-14',
    bedTime: '22:45',
    wakeTime: '07:00',
    duration: 495,
    quality: 5,
    notes: 'Excellent sleep quality',
  },
  {
    id: '5',
    date: '2026-01-13',
    bedTime: '23:30',
    wakeTime: '07:45',
    duration: 495,
    quality: 5,
    notes: '',
  },
  {
    id: '6',
    date: '2026-01-12',
    bedTime: '00:00',
    wakeTime: '07:15',
    duration: 435,
    quality: 3,
    notes: 'Too late bedtime',
  },
  {
    id: '7',
    date: '2026-01-11',
    bedTime: '23:00',
    wakeTime: '07:00',
    duration: 480,
    quality: 4,
    notes: 'Regular night',
  },
];

/**
 * Sleep repository for managing sleep tracking data.
 */
export class SleepRepository {
  private key = 'sleepSessions';

  /**
   * Get all sleep sessions
   */
  async getAll(): Promise<SleepSessionDTO[]> {
    try {
      const raw = await AsyncStorage.getItem(this.key);
      if (raw) {
        const data = JSON.parse(raw);
        console.log('🌙 [SleepRepo] Loaded sleep sessions:', data);
        return data;
      }
      
      // Initialize with mock data on first load
      console.log('🌙 [SleepRepo] Initializing with mock sleep data');
      await AsyncStorage.setItem(this.key, JSON.stringify(INITIAL_SLEEP_DATA));
      return INITIAL_SLEEP_DATA;
    } catch (error) {
      console.error('🌙 [SleepRepo] Error loading sleep sessions:', error);
      return [];
    }
  }

  /**
   * Get sleep sessions for a specific date
   */
  async getByDate(date: string): Promise<SleepSessionDTO | null> {
    const sessions = await this.getAll();
    return sessions.find(s => s.date === date) || null;
  }

  /**
   * Get sleep sessions for the last N days
   */
  async getLastDays(days: number): Promise<SleepSessionDTO[]> {
    const sessions = await this.getAll();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return sessions.filter(s => {
      const sessionDate = new Date(s.date);
      return sessionDate >= cutoffDate;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  /**
   * Save or update a sleep session
   */
  async save(session: SleepSessionDTO): Promise<void> {
    try {
      const sessions = await this.getAll();
      const existingIndex = sessions.findIndex(s => s.date === session.date);
      
      if (existingIndex >= 0) {
        sessions[existingIndex] = session;
        console.log('🌙 [SleepRepo] Updated sleep session for date:', session.date);
      } else {
        sessions.push(session);
        console.log('🌙 [SleepRepo] Added new sleep session for date:', session.date);
      }
      
      console.log('🌙 [SleepRepo] Saving sleep sessions:', sessions);
      await AsyncStorage.setItem(this.key, JSON.stringify(sessions));
    } catch (error) {
      console.error('🌙 [SleepRepo] Error saving sleep session:', error);
      throw error;
    }
  }

  /**
   * Save multiple sleep sessions
   */
  async saveAll(sessions: SleepSessionDTO[]): Promise<void> {
    const allSessions = await this.getAll();
    
    for (const newSession of sessions) {
      const existingIndex = allSessions.findIndex(s => s.date === newSession.date);
      if (existingIndex >= 0) {
        allSessions[existingIndex] = newSession;
      } else {
        allSessions.push(newSession);
      }
    }
    
    await AsyncStorage.setItem(this.key, JSON.stringify(allSessions));
  }

  /**
   * Delete a sleep session
   */
  async delete(id: string): Promise<void> {
    try {
      const sessions = await this.getAll();
      const filtered = sessions.filter(s => s.id !== id);
      console.log('🌙 [SleepRepo] Deleting sleep session with id:', id);
      console.log('🌙 [SleepRepo] Remaining sessions:', filtered);
      await AsyncStorage.setItem(this.key, JSON.stringify(filtered));
    } catch (error) {
      console.error('🌙 [SleepRepo] Error deleting sleep session:', error);
      throw error;
    }
  }

  /**
   * Clear all sleep data
   */
  async clear(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.key);
      console.log('🌙 [SleepRepo] Cleared all sleep data');
    } catch (error) {
      console.error('🌙 [SleepRepo] Error clearing sleep data:', error);
      throw error;
    }
  }
}

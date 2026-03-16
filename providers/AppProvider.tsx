import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { exportMoneyDataToFile, getFormattedMoneyTableText } from '@/utilities/exportService';

// Repositories (mock implementations)
import { RunRepository, RunSessionDTO } from '@/repositories/RunRepository';
import { TransactionRepository, TransactionDTO } from '@/repositories/TransactionRepository';
import { HabitRepository, HabitDTO, HabitLogDTO } from '@/repositories/HabitRepository';
import { FoodRepository, FoodDTO } from '@/repositories/FoodRepository';
import { UserProfileRepository, UserProfileDTO } from '@/repositories/UserProfileRepository';
import { SleepRepository, SleepSessionDTO } from '@/repositories/SleepRepository';
import { WeightProgressRepository, WeightProgressEntry } from '@/repositories/WeightProgressRepository';
import { NoteRepository, NoteDTO } from '@/repositories/NoteRepository';

// Health calculation utilities
import {
  calculateBMI as calcBMI,
  calculateBMR as calcBMR,
  calculateTDEE as calcTDEE,
  calculateDailyCalorieTarget,
  calculateMacronutrients as calcMacros,
  getHealthMetrics as getHealthMetricsUtil,
  getPlanDetails as getPlanDetailsUtil,
  calculateWeightGoalTimeline,
  getHealthRecommendations,
  calculateWaterIntakeRecommendation,
  calculateProteinIntake,
  calculatePhysicalAge as calcPhysicalAge,
  getPhysicalAgeExplanation,
} from '@/utilities/healthCalculations';

// Notification service
import {
  getLastReminderTime,
  updateLastReminderTime,
  shouldShowMoneyReminder,
  getMoneyReminderMessage,
} from '@/utilities/notificationService';

// Date utilities - for device-based date/time operations
import {
  getTodayDate,
  getNow,
  getCurrentTimestamp,
  getCurrentMonthYear,
  getCurrentDay,
  formatDateToString,
  parseStringToDate,
  getDateComponents,
  createDateString,
  getDaysInMonth,
  addDays,
  getMonthName,
  getShortMonthName,
} from '@/utilities/dateUtils';

export type ThemeType = 'light' | 'dark';

export const THEME_CONFIG = {
  light: {
    background: '#FFFFFF',
    secondaryBackground: '#FFFFFF',
    tertiaryBackground: '#FFFFFF',
    text: '#0D1B2A',
    secondaryText: '#546E7A',
    border: '#F0F0F0',
    card: '#FFFFFF',
    accent: '#FF6B35',
  },
  dark: {
    background: '#0B0E1A',
    secondaryBackground: '#141B2F',
    tertiaryBackground: '#1E2847',
    text: '#F5F7FB',
    secondaryText: '#C5CCE0',
    border: '#2D3F5C',
    card: '#0F1420',
    accent: '#FF6B35',
  },
};

// Helper color mapping for dynamic theming
export const getThemedColor = (theme: ThemeType, colorType: keyof typeof THEME_CONFIG['light']) => {
  return THEME_CONFIG[theme][colorType];
};

const runRepo = new RunRepository();
const txRepo = new TransactionRepository();
const habitRepo = new HabitRepository();
const foodRepo = new FoodRepository();
const profileRepo = new UserProfileRepository();
const sleepRepo = new SleepRepository();
const weightProgressRepo = new WeightProgressRepository();
const noteRepo = new NoteRepository();

export interface Habit {
  id: string;
  title: string;
  color: string;
  icon?: string;
  completed: boolean;
  streak: number;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
}

export interface Transaction {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  date: string;
  notes?: string;
}

export interface FoodLog {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
  quantity?: number;
}

export interface RunSession {
  id: string;
  distance: number;
  steps: number;
  calories: number;
  duration: number;
  date: string;
  gpsCoordinates?: { lat: number; lng: number }[];
}

export interface SleepSession {
  id: string;
  date: string;
  bedTime: string;
  wakeTime: string;
  duration: number;
  quality: number;
  notes?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  weight: number;
  height: number;
  age: number;
  gender: 'male' | 'female' | 'other';
  fitnessGoal: 'lose' | 'maintain' | 'gain';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
  targetWeight: number;
  selectedPlan: 'basic' | 'standard' | 'premium' | 'custom';
  joinDate: string;
  profileImage?: string;
  currencySymbol?: string;
}

export interface Note {
  id: string;
  heading: string;
  content: string;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
  spent: number;
  month: number;
  year: number;
  createdAt: string;
  updatedAt: string;
}

const INITIAL_HABITS: Habit[] = [
  { id: '1', title: 'Abc', color: '#8B6B47', completed: false, streak: 5 },
  { id: '2', title: 'Walk', color: '#3B82F6', completed: false, streak: 12 },
  { id: '3', title: 'Gym', color: '#84CC16', completed: false, streak: 8 },
  { id: '4', title: 'As', color: '#DC2626', completed: false, streak: 3 },
];

export const [AppProvider, useApp] = createContextHook(() => {
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  const [runSessions, setRunSessions] = useState<RunSession[]>([]);
  const [sleepSessions, setSleepSessions] = useState<SleepSession[]>([]);
  const [weightProgress, setWeightProgress] = useState<WeightProgressEntry[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [theme, setTheme] = useState<ThemeType>('dark');
  const [gridShape, setGridShape] = useState<'rounded_square' | 'circle'>('rounded_square');
  
  // Settings State
  const [temperatureUnit, setTemperatureUnit] = useState<'C' | 'F'>('C');
  const [distanceUnit, setDistanceUnit] = useState<'km' | 'miles'>('km');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>('kg');
  const [currencySymbol, setCurrencySymbol] = useState<'₹' | '$' | '€' | '¥' | '£'>('$');
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'John Doe',
    email: 'john.doe@example.com',
    weight: 75,
    height: 175,
    age: 30,
    gender: 'male',
    fitnessGoal: 'maintain',
    activityLevel: 'moderate',
    targetWeight: 72,
    selectedPlan: 'standard',
    joinDate: '2026-01-01',
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load theme from AsyncStorage
      const savedTheme = await AsyncStorage.getItem('appTheme');
      if (savedTheme && ['light', 'dark'].includes(savedTheme)) {
        setTheme(savedTheme as ThemeType);
      }

      // Load grid shape preference from AsyncStorage
      const savedGridShape = await AsyncStorage.getItem('gridShape');
      if (savedGridShape && ['rounded_square', 'circle'].includes(savedGridShape)) {
        setGridShape(savedGridShape as 'rounded_square' | 'circle');
      }

      // Load Temperature Unit
      const savedTemperatureUnit = await AsyncStorage.getItem('temperatureUnit');
      if (savedTemperatureUnit && ['C', 'F'].includes(savedTemperatureUnit)) {
        setTemperatureUnit(savedTemperatureUnit as 'C' | 'F');
      }

      // Load Distance Unit
      const savedDistanceUnit = await AsyncStorage.getItem('distanceUnit');
      if (savedDistanceUnit && ['km', 'miles'].includes(savedDistanceUnit)) {
        setDistanceUnit(savedDistanceUnit as 'km' | 'miles');
      }

      // Load Weight Unit
      const savedWeightUnit = await AsyncStorage.getItem('weightUnit');
      if (savedWeightUnit && ['kg', 'lbs'].includes(savedWeightUnit)) {
        setWeightUnit(savedWeightUnit as 'kg' | 'lbs');
      }

      // Load Currency Symbol
      const savedCurrencySymbol = await AsyncStorage.getItem('currencySymbol');
      if (savedCurrencySymbol && ['₹', '$', '€', '¥', '£'].includes(savedCurrencySymbol)) {
        setCurrencySymbol(savedCurrencySymbol as '₹' | '$' | '€' | '¥' | '£');
      }

      // Load from mock repositories (AsyncStorage under the hood) with individual error handling
      const results = await Promise.allSettled([
        habitRepo.getHabits(),
        habitRepo.getHabitLogs(),
        txRepo.getAll(),
        foodRepo.getAll(),
        runRepo.getAll(),
        profileRepo.get(),
        sleepRepo.getAll(),
        weightProgressRepo.getAll(),
        noteRepo.getNotes(),
      ]);

      // Process results safely
      const [habitsResult, habitLogsResult, transactionsResult, foodLogsResult, runSessionsResult, profileResult, sleepResult, weightProgressResult, notesResult] = results;

      if (habitsResult.status === 'fulfilled' && habitsResult.value) {
        if (habitsResult.value && habitsResult.value.length > 0) {
          let loadedHabits = habitsResult.value as any;
          
          // Migration: If existing user has more than 15 habits, delete the latest added habits to limit to 15
          const MAX_HABITS_LIMIT = 15;
          if (loadedHabits.length > MAX_HABITS_LIMIT) {
            const excessCount = loadedHabits.length - MAX_HABITS_LIMIT;
            console.log(`🔄 Migration: User has ${loadedHabits.length} habits. Removing the latest ${excessCount} habit(s) to limit to ${MAX_HABITS_LIMIT}...`);
            // Remove the excess habits from the end (latest added habits)
            loadedHabits = loadedHabits.slice(0, MAX_HABITS_LIMIT);
            // Persist the migrated habits
            try {
              await habitRepo.saveHabits(loadedHabits as HabitDTO[]);
              console.log(`✅ Migration complete: ${excessCount} habit(s) deleted. Total habits now: ${MAX_HABITS_LIMIT}.`);
            } catch (error) {
              console.error('Failed to save migrated habits:', error);
            }
          }
          
          setHabits(loadedHabits);
        } else {
          setHabits([]);
        }
      } else if (habitsResult.status === 'rejected') {
        console.warn('Failed to load habits:', habitsResult.reason);
        setHabits([]);
      }

      if (habitLogsResult.status === 'fulfilled' && habitLogsResult.value) {
        setHabitLogs(habitLogsResult.value && habitLogsResult.value.length > 0 ? habitLogsResult.value as any : []);
      } else if (habitLogsResult.status === 'rejected') {
        console.warn('Failed to load habit logs:', habitLogsResult.reason);
        setHabitLogs([]);
      }

      if (transactionsResult.status === 'fulfilled' && transactionsResult.value) {
        setTransactions(transactionsResult.value && transactionsResult.value.length > 0 ? transactionsResult.value as any : []);
      } else if (transactionsResult.status === 'rejected') {
        console.warn('Failed to load transactions:', transactionsResult.reason);
        setTransactions([]);
      }

      if (foodLogsResult.status === 'fulfilled' && foodLogsResult.value) {
        setFoodLogs(foodLogsResult.value && foodLogsResult.value.length > 0 ? foodLogsResult.value as any : []);
      } else if (foodLogsResult.status === 'rejected') {
        console.warn('Failed to load food logs:', foodLogsResult.reason);
        setFoodLogs([]);
      }

      if (runSessionsResult.status === 'fulfilled' && runSessionsResult.value) {
        setRunSessions(runSessionsResult.value && runSessionsResult.value.length > 0 ? runSessionsResult.value as any : []);
      } else if (runSessionsResult.status === 'rejected') {
        console.warn('Failed to load run sessions:', runSessionsResult.reason);
        setRunSessions([]);
      }

      if (profileResult.status === 'fulfilled' && profileResult.value) {
        setUserProfile(profileResult.value as any);
      } else if (profileResult.status === 'rejected') {
        console.warn('Failed to load profile:', profileResult.reason);
      }

      if (sleepResult.status === 'fulfilled' && sleepResult.value) {
        setSleepSessions(sleepResult.value && sleepResult.value.length > 0 ? sleepResult.value as any : []);
      } else if (sleepResult.status === 'rejected') {
        console.warn('Failed to load sleep sessions:', sleepResult.reason);
        setSleepSessions([]);
      }

      if (weightProgressResult.status === 'fulfilled' && weightProgressResult.value) {
        setWeightProgress(weightProgressResult.value && weightProgressResult.value.length > 0 ? weightProgressResult.value : []);
      } else if (weightProgressResult.status === 'rejected') {
        console.warn('Failed to load weight progress:', weightProgressResult.reason);
      }

      if (notesResult.status === 'fulfilled' && notesResult.value) {
        setNotes(notesResult.value && notesResult.value.length > 0 ? notesResult.value as any : []);
      } else if (notesResult.status === 'rejected') {
        console.warn('Failed to load notes:', notesResult.reason);
        setNotes([]);
      }

      // Check if money reminder should be shown
      try {
        const lastReminderTime = await getLastReminderTime(AsyncStorage);
        if (shouldShowMoneyReminder(lastReminderTime)) {
          const reminderMessage = getMoneyReminderMessage();
          console.log(`💰 Money Reminder: ${reminderMessage.title} - ${reminderMessage.body}`);
          // Update last reminder time
          await updateLastReminderTime(AsyncStorage);
        }
      } catch (error) {
        console.error('Error checking money reminder:', error);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // ⭐ DAILY STREAK CHECK: Run every day at 00:05 AM to detect missed habits
  // This recalculates all streaks and resets them if any days were missed
  useEffect(() => {
    // Only set up ONE timeout per app lifetime - don't re-run this effect
    const setupDailyStreakCheck = () => {
      const now = new Date();
      const nextCheck = new Date(now);
      nextCheck.setDate(nextCheck.getDate() + 1); // Tomorrow
      nextCheck.setHours(0, 5, 0, 0); // 00:05 AM
      
      const timeUntilNextCheck = nextCheck.getTime() - now.getTime();
      
      const timeout = setTimeout(() => {
        console.log('🎯 Daily streak check at 00:05 AM - recalculating all streaks...');
        // Note: recalculateAllStreaks will use current habitLogs via closure
        recalculateAllStreaks();
        
        // Schedule next day's check
        setupDailyStreakCheck();
      }, timeUntilNextCheck);
      
      return timeout;
    };
    
    const timeoutId = setupDailyStreakCheck();
    return () => clearTimeout(timeoutId);
  }, []);

  const saveHabits = async (newHabits: Habit[]) => {
    setHabits(newHabits);
    await habitRepo.saveHabits(newHabits as HabitDTO[]);
  };

  const saveHabitLogs = async (newLogs: HabitLog[]) => {
    setHabitLogs(newLogs);
    await habitRepo.saveHabitLogs(newLogs as HabitLogDTO[]);
  };

  const saveTransactions = async (newTransactions: Transaction[]) => {
    setTransactions(newTransactions);
    // Persist via repo
    await Promise.all(newTransactions.map(t => txRepo.save(t as TransactionDTO)));
  };

  const saveFoodLogs = async (newFoodLogs: FoodLog[]) => {
    setFoodLogs(newFoodLogs);
    await foodRepo.saveAll(newFoodLogs as FoodDTO[]);
  };

  const saveRunSessions = async (newRunSessions: RunSession[]) => {
    setRunSessions(newRunSessions);
    // Use repo.save for each run (keeps newest first)
    await Promise.all(newRunSessions.map(r => runRepo.save(r as RunSessionDTO)));
  };

  const saveUserProfile = async (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    await profileRepo.save(newProfile as UserProfileDTO);
  };

  /**
   * Calculate Snapchat-style streak: Only counts consecutive daily completions (no gaps allowed).
   * Logic:
   * 1. Count backwards from today (or yesterday if today incomplete)
   * 2. Count only consecutive COMPLETED days
   * 3. Stop immediately when hitting a missing day
   * 4. If today is incomplete, show yesterday's streak count
   * 5. If user backdates a missing day, streak is restored automatically
   */
  const calculateSnapchatStreak = (habitId: string, updatedLogs: HabitLog[]): number => {
    const todayStr = getTodayDate();
    
    // Get all logs for this habit, sorted by date descending (newest first)
    const habitLogsForId = updatedLogs
      .filter((l) => l.habitId === habitId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (habitLogsForId.length === 0) return 0;

    // Build a map of completed dates for quick O(1) lookup
    const completedDatesMap = new Set(
      habitLogsForId.filter(l => l.completed).map(l => l.date)
    );

    // Start from today and count backwards through consecutive completed days
    let currentDate = new Date(todayStr);
    let streak = 0;

    // Count backwards day-by-day, checking if each day is in the completed set
    // This handles: today incomplete = show yesterday's count, backdating = streak restores
    for (let i = 0; i < 365; i++) {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
      
      if (completedDatesMap.has(dateStr)) {
        // Day is completed, increment streak and continue backwards
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        // Missing day breaks the streak - stop counting
        break;
      }
    }

    return streak;
  };

  /**
   * Recalculate streaks for ALL habits
   * Called:
   * - On app startup (after loadData completes)
   * - Every day at 00:05 AM (to detect missed days)
   * - Real-time when habit logs change
   */
  const recalculateAllStreaks = (logsToUse?: HabitLog[]) => {
    const logsForCalc = logsToUse || habitLogs;
    
    const updatedHabits = habits.map(habit => {
      const newStreak = calculateSnapchatStreak(habit.id, logsForCalc);
      if (habit.streak !== newStreak) {
        console.log(`🔄 Streak update: ${habit.title} ${habit.streak} → ${newStreak}`);
        return { ...habit, streak: newStreak };
      }
      return habit;
    });
    
    const hasChanges = updatedHabits.some((h, idx) => h.streak !== habits[idx].streak);
    if (hasChanges) {
      saveHabits(updatedHabits);
    }
  };

  const updateHabitLog = (habitId: string, date: string, completed: boolean) => {
    const existingLog = habitLogs.find(
      (l) => l.habitId === habitId && l.date === date
    );

    let updatedLogs: HabitLog[];
    if (existingLog) {
      updatedLogs = habitLogs.map((l) =>
        l.habitId === habitId && l.date === date
          ? { ...l, completed }
          : l
      );
    } else {
      updatedLogs = [
        ...habitLogs,
        {
          id: Date.now().toString(),
          habitId,
          date,
          completed,
        },
      ];
    }

    saveHabitLogs(updatedLogs);

    // Real-time streak update: Recalculate immediately (handles backdating and streak restore)
    const newStreak = calculateSnapchatStreak(habitId, updatedLogs);
    const updatedHabits = habits.map((h) =>
      h.id === habitId ? { ...h, streak: newStreak } : h
    );
    saveHabits(updatedHabits);
  };

  const toggleHabit = (habitId: string) => {
    const updatedHabits = habits.map(h => 
      h.id === habitId ? { ...h, completed: !h.completed } : h
    );
    saveHabits(updatedHabits);
  };

  const addHabit = (habit: Habit) => {
    // Enforce maximum habit limit of 15
    const MAX_HABITS = 15;
    if (habits.length >= MAX_HABITS) {
      throw new Error(`Maximum of ${MAX_HABITS} habits allowed. Please delete a habit before adding a new one.`);
    }
    saveHabits([...habits, habit]);
  };

  const removeHabit = async (habitId: string) => {
    try {
      // Remove the habit from the habits list
      const updatedHabits = habits.filter(h => h.id !== habitId);
      await saveHabits(updatedHabits);
      
      // Remove all logs associated with this habit
      const updatedLogs = habitLogs.filter(log => log.habitId !== habitId);
      await saveHabitLogs(updatedLogs);
    } catch (error) {
      console.error('Failed to remove habit:', error);
      throw error;
    }
  };

  const updateHabit = async (habitId: string, updates: Partial<Habit>) => {
    try {
      const updatedHabits = habits.map(h => 
        h.id === habitId ? { ...h, ...updates } : h
      );
      await saveHabits(updatedHabits);
    } catch (error) {
      console.error('Failed to update habit:', error);
      throw error;
    }
  };

  const addTransaction = async (transaction: Transaction) => {
    try {
      // Validate transaction
      if (!transaction || !transaction.id || transaction.amount <= 0 || !transaction.type || !transaction.category) {
        throw new Error('Invalid transaction data');
      }
      await txRepo.save(transaction as TransactionDTO);
      setTransactions(prev => [transaction, ...prev]);
    } catch (error) {
      console.error('Failed to add transaction:', error);
      throw error;
    }
  };

  const updateTransaction = async (transaction: Transaction) => {
    try {
      // Validate transaction
      if (!transaction || !transaction.id || transaction.amount <= 0 || !transaction.type || !transaction.category) {
        throw new Error('Invalid transaction data');
      }
      await txRepo.save(transaction as TransactionDTO);
      setTransactions(prev => prev.map(t => t.id === transaction.id ? transaction : t));
    } catch (error) {
      console.error('Failed to update transaction:', error);
      throw error;
    }
  };

  const removeTransaction = async (transactionId: string) => {
    try {
      if (!transactionId) {
        throw new Error('Transaction ID is required');
      }
      await txRepo.remove(transactionId);
      setTransactions(prev => prev.filter(t => t.id !== transactionId));
    } catch (error) {
      console.error('Failed to remove transaction:', error);
      throw error;
    }
  };

  const addFoodLog = async (food: FoodLog) => {
    try {
      // Validate food log
      if (!food || !food.id || !food.name || food.calories < 0) {
        throw new Error('Invalid food log data');
      }
      await foodRepo.saveAll([...foodLogs, food] as FoodDTO[]);
      setFoodLogs(prev => [...prev, food]);
    } catch (error) {
      console.error('Failed to add food log:', error);
      throw error;
    }
  };

  const removeFoodLog = async (foodId: string) => {
    try {
      if (!foodId) {
        throw new Error('Food ID is required');
      }
      const filtered = foodLogs.filter(f => f.id !== foodId);
      await foodRepo.saveAll(filtered as FoodDTO[]);
      setFoodLogs(filtered);
    } catch (error) {
      console.error('Failed to remove food log:', error);
      throw error;
    }
  };

  const updateFoodLog = async (foodId: string, updatedFood: Partial<FoodLog>) => {
    try {
      if (!foodId) {
        throw new Error('Food ID is required');
      }
      const updated = foodLogs.map(f => 
        f.id === foodId ? { ...f, ...updatedFood } : f
      );
      await foodRepo.saveAll(updated as FoodDTO[]);
      setFoodLogs(updated);
    } catch (error) {
      console.error('Failed to update food log:', error);
      throw error;
    }
  };

  const addRunSession = async (run: RunSession) => {
    try {
      // Validate run session
      if (!run || !run.id || run.distance < 0 || run.duration < 0) {
        throw new Error('Invalid run session data');
      }
      await runRepo.save(run as RunSessionDTO);
      setRunSessions(prev => [run, ...prev]);
    } catch (error) {
      console.error('Failed to add run session:', error);
      throw error;
    }
  };

  const updateRunSession = async (run: RunSession) => {
    try {
      // Validate run session
      if (!run || !run.id || run.distance < 0 || run.duration < 0) {
        throw new Error('Invalid run session data');
      }
      await runRepo.save(run as RunSessionDTO);
      setRunSessions(prev => prev.map(r => r.id === run.id ? run : r));
    } catch (error) {
      console.error('Failed to update run session:', error);
      throw error;
    }
  };

  const updateUserProfile = async (profile: UserProfile) => {
    await profileRepo.save(profile as UserProfileDTO);
    setUserProfile(profile);
  };

  const addSleepSession = async (sleep: SleepSession) => {
    try {
      console.log('🌙 [AppProvider] addSleepSession called with:', sleep);
      await sleepRepo.save(sleep as SleepSessionDTO);
      console.log('🌙 [AppProvider] addSleepSession saved to repo, updating state');
      setSleepSessions(prev => {
        // Prevent race condition: ensure only one entry per date
        const filtered = prev.filter(s => s.date !== sleep.date);
        return [sleep, ...filtered];
      });
      console.log('🌙 [AppProvider] addSleepSession state updated');
    } catch (error) {
      console.error('🌙 [AppProvider] Failed to add sleep session:', error);
      throw error;
    }
  };

  const updateSleepSession = async (sleep: SleepSession) => {
    try {
      console.log('🌙 [AppProvider] updateSleepSession called with:', sleep);
      await sleepRepo.save(sleep as SleepSessionDTO);
      console.log('🌙 [AppProvider] updateSleepSession saved to repo, updating state');
      setSleepSessions(prev => {
        const exists = prev.some(s => s.date === sleep.date);
        if (exists) {
          return prev.map(s => s.date === sleep.date ? sleep : s);
        } else {
          return [sleep, ...prev];
        }
      });
      console.log('🌙 [AppProvider] updateSleepSession state updated');
    } catch (error) {
      console.error('🌙 [AppProvider] Failed to update sleep session:', error);
      throw error;
    }
  };

  const removeSleepSession = async (id: string) => {
    try {
      console.log('🌙 [AppProvider] removeSleepSession called with id:', id);
      await sleepRepo.delete(id);
      setSleepSessions(prev => prev.filter(s => s.id !== id));
      console.log('🌙 [AppProvider] removeSleepSession state updated');
    } catch (error) {
      console.error('🌙 [AppProvider] Failed to remove sleep session:', error);
      throw error;
    }
  };

  const getTodayFoodLogs = () => {
    const today = getTodayDate();
    return foodLogs.filter(f => f.date === today);
  };

  /**
   * Get today's completed habits count based on habit logs (not the generic completed flag)
   * This ensures Home section reflects actual daily completions, not just the habit's completed state
   */
  const getTodayCompletedHabitsCount = () => {
    const today = getTodayDate();
    const todayLogs = habitLogs.filter(log => log.date === today && log.completed);
    return {
      completed: todayLogs.length,
      total: habits.length,
    };
  };

  const getDayFoodLogs = (day: number, month?: number, year?: number) => {
    let dateStr: string;
    if (month !== undefined && year !== undefined) {
      dateStr = createDateString(day, month, year);
    } else {
      // If no month/year provided, use current month/year
      const { month: currentMonth, year: currentYear } = getCurrentMonthYear();
      dateStr = createDateString(day, currentMonth, currentYear);
    }
    return foodLogs.filter(f => f.date === dateStr);
  };

  const getDayCalories = (day: number, month?: number, year?: number) => {
    const dayFoods = getDayFoodLogs(day, month, year);
    return dayFoods.reduce((sum, food) => sum + food.calories, 0);
  };

  const getCalorieStatus = (day: number, month?: number, year?: number) => {
    const dailyTarget = calculateDailyCalorieTargetFunc();
    const actualCalories = getDayCalories(day, month, year);
    const difference = actualCalories - dailyTarget;
    const percentageOfTarget = (actualCalories / dailyTarget) * 100;

    // Calorie validation logic: 
    // GREEN: 70% - 150% of target (healthy range)
    // RED: Below 70% OR above 150% of target (unhealthy range)
    let validationColor = '#EF4444'; // Default: Red
    
    if (actualCalories > 0) {
      if (percentageOfTarget >= 70 && percentageOfTarget <= 150) {
        validationColor = '#22C55E'; // Green: Within healthy range
      } else {
        validationColor = '#EF4444'; // Red: Outside healthy range
      }
    }

    // Goal-aware status for context
    let goalAwareStatus = 'neutral';
    if (userProfile.fitnessGoal === 'gain') {
      goalAwareStatus = difference >= 0 ? 'surplus' : 'deficit';
    } else if (userProfile.fitnessGoal === 'lose') {
      goalAwareStatus = difference <= 0 ? 'deficit' : 'surplus';
    }

    return {
      calories: actualCalories,
      difference,
      color: validationColor, // Use validation color for calendar display
      status: goalAwareStatus,
      validationPercentage: percentageOfTarget,
      isHealthy: percentageOfTarget >= 70 && percentageOfTarget <= 150,
    };
  };

  const getTodayTransactions = () => {
    const today = getTodayDate();
    return transactions.filter(t => t.date === today);
  };

  const getWeekHabitData = () => {
    const today = new Date();
    const weekData = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const dayLogs = habitLogs.filter(log => log.date === dateStr && log.completed);
      const completedCount = dayLogs.length;
      
      weekData.push({
        day: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()],
        value: completedCount,
      });
    }
    
    return weekData;
  };

  const getWeekCalorieData = () => {
    const today = new Date();
    const weekData = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const dayFoods = foodLogs.filter(f => f.date === dateStr);
      const totalCalories = dayFoods.reduce((sum, f) => sum + f.calories, 0);
      
      weekData.push({
        day: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()],
        value: totalCalories,
      });
    }
    
    return weekData;
  };

  const getWeekSpendingData = () => {
    const today = new Date();
    const weekData = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const dayExpenses = transactions.filter(t => t.date === dateStr && t.type === 'expense');
      const totalExpenses = dayExpenses.reduce((sum, t) => sum + t.amount, 0);
      
      weekData.push({
        day: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][date.getDay()],
        value: totalExpenses,
      });
    }
    
    return weekData;
  };

  const calculateBMI = (weight?: number) => {
    const w = weight ?? userProfile.weight;
    return parseFloat(calcBMI(w, userProfile.height).toFixed(1));
  };

  const calculateBMR = () => {
    return calcBMR(userProfile.weight, userProfile.height, userProfile.age, userProfile.gender);
  };

  const calculateTDEE = () => {
    const bmr = calculateBMR();
    return calcTDEE(bmr, userProfile.activityLevel);
  };

  const calculateDailyCalorieTargetFunc = () => {
    const tdee = calculateTDEE();
    return calculateDailyCalorieTarget(tdee, userProfile.fitnessGoal, userProfile.selectedPlan);
  };

  const calculateMacronutrients = (calories?: number) => {
    const dailyCalories = calories ?? calculateDailyCalorieTargetFunc();
    return calcMacros(dailyCalories, userProfile.fitnessGoal);
  };

  const getHealthMetrics = () => {
    return getHealthMetricsUtil(
      userProfile.weight,
      userProfile.height,
      userProfile.age,
      userProfile.gender,
      userProfile.fitnessGoal,
      userProfile.activityLevel,
      userProfile.targetWeight
    );
  };

  const getPlanDetails = (plan: 'basic' | 'standard' | 'premium' | 'custom') => {
    return getPlanDetailsUtil(plan);
  };

  const getWeightGoalTimeline = () => {
    return calculateWeightGoalTimeline(userProfile.weight, userProfile.targetWeight, userProfile.fitnessGoal);
  };

  const getHealthRecommendationsFunc = () => {
    const metrics = getHealthMetrics();
    return getHealthRecommendations(metrics);
  };

  const getWaterIntakeRecommendation = () => {
    return calculateWaterIntakeRecommendation(userProfile.weight, userProfile.activityLevel);
  };

  const getProteinIntakeRecommendation = () => {
    return calculateProteinIntake(userProfile.weight, userProfile.fitnessGoal);
  };

  const calculatePhysicalAge = () => {
    return calcPhysicalAge(
      userProfile.weight,
      userProfile.height,
      userProfile.age,
      userProfile.gender,
      userProfile.activityLevel,
      userProfile.fitnessGoal,
      userProfile.targetWeight
    );
  };

  const getPhysicalAgeInfo = () => {
    const physicalAgeData = calculatePhysicalAge();
    const explanation = getPhysicalAgeExplanation(physicalAgeData.physicalAge, userProfile.age);
    return {
      ...physicalAgeData,
      explanation,
    };
  };

  const getTotalTerritory = () => {
    return runSessions.reduce((sum, run) => sum + (run.distance * 0.15), 0);
  };

  const getWeekTerritory = () => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    return runSessions
      .filter(run => new Date(run.date) >= weekAgo)
      .reduce((sum, run) => sum + (run.distance * 0.15), 0);
  };

  const getTotalSteps = () => {
    return runSessions.reduce((sum, run) => sum + run.steps, 0);
  };

  const getTotalDistance = () => {
    return runSessions.reduce((sum, run) => sum + run.distance, 0);
  };

  const setAppTheme = async (newTheme: ThemeType) => {
    setTheme(newTheme);
    await AsyncStorage.setItem('appTheme', newTheme);
  };

  const setHabitGridShape = async (shape: 'rounded_square' | 'circle') => {
    setGridShape(shape);
    await AsyncStorage.setItem('gridShape', shape);
  };

  // Settings Update Functions
  const setAppTemperatureUnit = async (unit: 'C' | 'F') => {
    setTemperatureUnit(unit);
    await AsyncStorage.setItem('temperatureUnit', unit);
  };

  const setAppDistanceUnit = async (unit: 'km' | 'miles') => {
    setDistanceUnit(unit);
    await AsyncStorage.setItem('distanceUnit', unit);
  };

  const setAppWeightUnit = async (unit: 'kg' | 'lbs') => {
    setWeightUnit(unit);
    await AsyncStorage.setItem('weightUnit', unit);
  };

  const setAppCurrencySymbol = async (symbol: '₹' | '$' | '€' | '¥' | '£') => {
    setCurrencySymbol(symbol);
    await AsyncStorage.setItem('currencySymbol', symbol);
  };

  const addWeightProgress = async (weight: number, notes?: string) => {
    const bmi = calculateBMI(weight);
    const entry = await weightProgressRepo.add({
      weight,
      bmi,
      date: new Date().toISOString(),
      notes,
    });
    setWeightProgress(prev => [...prev, entry]);
    return entry;
  };

  const getWeightProgressStats = async () => {
    return await weightProgressRepo.getProgressStats();
  };

  const getWeightProgressHistory = (days: number = 30) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return weightProgress
      .filter(entry => new Date(entry.date) >= cutoffDate)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  // Budget Management Functions
  const addBudget = async (budget: Budget) => {
    try {
      if (!budget.category || budget.limit <= 0) {
        throw new Error('Invalid budget data');
      }
      setBudgets(prev => [...prev, budget]);
      await AsyncStorage.setItem(`budget_${budget.id}`, JSON.stringify(budget));
    } catch (error) {
      console.error('Failed to add budget:', error);
      throw error;
    }
  };

  const updateBudget = async (budget: Budget) => {
    try {
      if (!budget.id || !budget.category || budget.limit <= 0) {
        throw new Error('Invalid budget data');
      }
      setBudgets(prev => prev.map(b => b.id === budget.id ? budget : b));
      await AsyncStorage.setItem(`budget_${budget.id}`, JSON.stringify(budget));
    } catch (error) {
      console.error('Failed to update budget:', error);
      throw error;
    }
  };

  const removeBudget = async (id: string) => {
    try {
      setBudgets(prev => prev.filter(b => b.id !== id));
      await AsyncStorage.removeItem(`budget_${id}`);
    } catch (error) {
      console.error('Failed to remove budget:', error);
      throw error;
    }
  };

  const getBudgetsForCurrentMonth = () => {
    const { month, year } = getCurrentMonthYear();
    return budgets.filter(b => b.month === month && b.year === year);
  };

  const getBudgetForCategory = (category: string, month?: number, year?: number) => {
    const targetMonth = month ?? getCurrentMonthYear().month;
    const targetYear = year ?? getCurrentMonthYear().year;
    return budgets.find(b => b.category === category && b.month === targetMonth && b.year === targetYear);
  };

  const getSpentForCategory = (category: string, month?: number, year?: number) => {
    const targetMonth = month ?? getCurrentMonthYear().month;
    const targetYear = year ?? getCurrentMonthYear().year;
    
    return transactions
      .filter(t => {
        const txDate = new Date(t.date);
        return t.type === 'expense' && 
               t.category === category && 
               txDate.getMonth() === targetMonth && 
               txDate.getFullYear() === targetYear;
      })
      .reduce((sum, t) => sum + t.amount, 0);
  };

  // Export Money Section Data
  const exportMoneyData = async (format: 'csv' | 'json' = 'csv'): Promise<{ success: boolean; fileName?: string; error?: string }> => {
    try {
      const currencySymbol = userProfile?.currencySymbol || '₹';
      return await exportMoneyDataToFile(transactions, budgets, currencySymbol, format);
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  // Export Combined Habit & Money Data
  const exportAllData = async (format: 'csv' | 'json' = 'csv'): Promise<{ success: boolean; fileName?: string; error?: string }> => {
    try {
      const currencySymbol = userProfile?.currencySymbol || '₹';
      let fileName: string;
      let fileContent: string;
      let mimeType: string;

      const timestamp = new Date().toISOString().slice(0, 10);

      if (format === 'csv') {
        fileName = `Complete_Data_Export_${timestamp}.csv`;
        const { createCombinedExportCSV } = require('@/utilities/exportService');
        fileContent = createCombinedExportCSV(habits, habitLogs, transactions, budgets, currencySymbol);
        mimeType = 'text/csv';
      } else {
        fileName = `Complete_Data_Export_${timestamp}.json`;
        fileContent = JSON.stringify({
          exportDate: new Date().toISOString(),
          habits: habits,
          habitLogs: habitLogs,
          transactions: transactions,
          budgets: budgets,
          currency: currencySymbol,
          summary: {
            totalHabits: habits.length,
            totalHabitLogs: habitLogs.length,
            totalTransactions: transactions.length,
            totalBudgets: budgets.length,
          }
        }, null, 2);
        mimeType = 'application/json';
      }

      // Download file to device
      const { downloadFile } = require('@/utilities/exportService');
      const downloadResult = await downloadFile(fileName, mimeType, fileContent);

      if (!downloadResult.success) {
        return {
          success: false,
          error: downloadResult.error || 'Failed to download file. Please try again.',
        };
      }

      return {
        success: true,
        fileName: fileName,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  };

  const getMoneyTablePreview = (): string => {
    try {
      const currencySymbol = userProfile?.currencySymbol || '₹';
      return getFormattedMoneyTableText(transactions, budgets, currencySymbol);
    } catch (error) {
      console.error('Error generating money table preview:', error);
      return '';
    }
  };

  const reorderHabits = async (reorderedHabits: Habit[]) => {
    try {
      // Validate reordered habits array
      if (!Array.isArray(reorderedHabits) || reorderedHabits.length === 0) {
        throw new Error('Invalid reordered habits array');
      }
      
      // Verify all habit IDs match
      const originalIds = new Set(habits.map(h => h.id));
      const reorderedIds = new Set(reorderedHabits.map(h => h.id));
      
      if (originalIds.size !== reorderedIds.size || 
          ![...originalIds].every(id => reorderedIds.has(id))) {
        throw new Error('Habit IDs mismatch after reordering');
      }
      
      // Save the reordered habits
      await saveHabits(reorderedHabits);
    } catch (error) {
      console.error('Failed to reorder habits:', error);
      throw error;
    }
  };

  // Note Management Functions
  const addNote = async (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (!note.heading || note.heading.length > 25) {
        throw new Error('Heading is required and must be 25 characters or less');
      }
      if (!note.content || note.content.length > 200) {
        throw new Error('Content is required and must be 200 characters or less');
      }
      
      const newNote = await noteRepo.addNote(note);
      setNotes(prev => [...prev, newNote]);
      return newNote;
    } catch (error) {
      console.error('Failed to add note:', error);
      throw error;
    }
  };

  const updateNote = async (id: string, updates: Partial<Omit<Note, 'id' | 'createdAt'>>) => {
    try {
      const updatedNote = await noteRepo.updateNote(id, updates);
      if (updatedNote) {
        setNotes(prev => prev.map(n => n.id === id ? updatedNote : n));
      }
      return updatedNote;
    } catch (error) {
      console.error('Failed to update note:', error);
      throw error;
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await noteRepo.deleteNote(id);
      setNotes(prev => prev.filter(n => n.id !== id));
    } catch (error) {
      console.error('Failed to delete note:', error);
      throw error;
    }
  };

  const getNotesByDate = (date: string) => {
    return notes.filter(n => n.date === date);
  };

  const getNotesByDateRange = (startDate: string, endDate: string) => {
    return notes.filter(n => n.date >= startDate && n.date <= endDate);
  };

  const getTodayNotes = () => {
    const today = getTodayDate();
    return getNotesByDate(today);
  };

  const getLast6MonthsNotes = () => {
    const today = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const startDate = sixMonthsAgo.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];
    
    return getNotesByDateRange(startDate, endDate);
  };

  return {
    habits,
    habitLogs,
    transactions,
    foodLogs,
    runSessions,
    sleepSessions,
    userProfile,
    weightProgress,
    budgets,
    theme,
    isLoading,
    toggleHabit,
    addHabit,
    removeHabit,
    updateHabit,
    reorderHabits,
    updateHabitLog,
    addTransaction,
    removeTransaction,
    addFoodLog,
    removeFoodLog,
    updateFoodLog,
    addRunSession,
    updateRunSession,
    addSleepSession,
    updateSleepSession,
    removeSleepSession,
    updateUserProfile,
    setAppTheme,
    getTodayFoodLogs,
    getTodayTransactions,
    getWeekHabitData,
    getWeekCalorieData,
    getWeekSpendingData,
    calculateBMI,
    calculateBMR,
    calculateTDEE,
    calculateMacronutrients,
    getHealthMetrics,
    getPlanDetails,
    getWeightGoalTimeline,
    getHealthRecommendationsFunc,
    getWaterIntakeRecommendation,
    getProteinIntakeRecommendation,
    calculatePhysicalAge,
    getPhysicalAgeInfo,
    calculateDailyCalorieTarget: calculateDailyCalorieTargetFunc,
    getTotalTerritory,
    getWeekTerritory,
    getTotalSteps,
    getTotalDistance,
    updateTransaction,
    addWeightProgress,
    getWeightProgressStats,
    getWeightProgressHistory,
    getDayFoodLogs,
    getDayCalories,
    getCalorieStatus,
    addBudget,
    updateBudget,
    removeBudget,
    getBudgetsForCurrentMonth,
    getBudgetForCategory,
    getSpentForCategory,
    exportMoneyData,
    exportAllData,
    getMoneyTablePreview,
    getTodayCompletedHabitsCount,
    gridShape,
    setHabitGridShape,
    notes,
    addNote,
    updateNote,
    deleteNote,
    getNotesByDate,
    getNotesByDateRange,
    getTodayNotes,
    getLast6MonthsNotes,
    // Settings
    temperatureUnit,
    distanceUnit,
    weightUnit,
    currencySymbol,
    setAppTemperatureUnit,
    setAppDistanceUnit,
    setAppWeightUnit,
    setAppCurrencySymbol,
  };
});

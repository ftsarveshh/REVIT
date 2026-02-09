export interface Habit {
  id: string;
  title: string;
  icon: string;
  frequency: string;
  completed: boolean;
  streak: number;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
  intensity: number;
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
  territoryHexes?: string[];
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

export interface DayData {
  day: string;
  habits: number;
  calories: number;
  spending: number;
}

export const MOCK_HABITS: Habit[] = [
  { id: '1', title: 'Morning Run', icon: 'activity', frequency: 'Daily', completed: false, streak: 5 },
  { id: '2', title: 'Meditation', icon: 'brain', frequency: 'Daily', completed: true, streak: 12 },
  { id: '3', title: 'Read 30 min', icon: 'book-open', frequency: 'Daily', completed: false, streak: 8 },
  { id: '4', title: 'No Social Media', icon: 'smartphone-off', frequency: 'Daily', completed: true, streak: 3 },
  { id: '5', title: 'Gym Workout', icon: 'dumbbell', frequency: 'M/W/F', completed: false, streak: 4 },
  { id: '6', title: 'Journal', icon: 'pen-tool', frequency: 'Daily', completed: true, streak: 15 },
  { id: '7', title: 'No Swiggy', icon: 'utensils-crossed', frequency: 'Daily', completed: false, streak: 2 },
  { id: '8', title: 'Cold Shower', icon: 'droplet', frequency: 'Daily', completed: false, streak: 7 },
  { id: '9', title: 'Protein Shake', icon: 'milk', frequency: 'Daily', completed: true, streak: 10 },
  { id: '10', title: 'Sleep by 11', icon: 'moon', frequency: 'Daily', completed: false, streak: 6 },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: '1', amount: 500, type: 'expense', category: 'Swiggy/Zomato', date: '2026-01-10', notes: 'Lunch order' },
  { id: '2', amount: 1200, type: 'expense', category: 'House Help', date: '2026-01-09', notes: 'Monthly payment' },
  { id: '3', amount: 5000, type: 'income', category: 'Freelance', date: '2026-01-08' },
  { id: '4', amount: 800, type: 'expense', category: 'Kirana', date: '2026-01-08', notes: 'Groceries' },
  { id: '5', amount: 250, type: 'expense', category: 'Ola/Uber', date: '2026-01-07' },
  { id: '6', amount: 2000, type: 'expense', category: 'SIP/Investment', date: '2026-01-05' },
];

export const MOCK_WEEK_DATA: DayData[] = [
  { day: 'M', habits: 7, calories: 2100, spending: 450 },
  { day: 'T', habits: 8, calories: 1950, spending: 320 },
  { day: 'W', habits: 6, calories: 2200, spending: 890 },
  { day: 'T', habits: 9, calories: 2050, spending: 250 },
  { day: 'F', habits: 7, calories: 2300, spending: 670 },
  { day: 'S', habits: 5, calories: 2500, spending: 1200 },
  { day: 'S', habits: 4, calories: 2400, spending: 450 },
];

export const BUDGET_CATEGORIES = [
  'House Help',
  'Kirana',
  'Swiggy/Zomato',
  'SIP/Investment',
  'Ola/Uber',
  'Entertainment',
  'Healthcare',
  'Shopping',
  'Other',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investment Returns',
  'Gift',
  'Rent',
  'Other',
];

export const HABIT_PACKS = [
  {
    id: 'morning',
    name: 'Morning Routine',
    habits: ['Wake up 6AM', 'Meditation', 'Exercise', 'Healthy Breakfast'],
  },
  {
    id: 'student',
    name: 'Student Focus',
    habits: ['Study 4hrs', 'No Social Media', 'Read', 'Early Sleep'],
  },
  {
    id: 'fitness',
    name: 'Fitness Pro',
    habits: ['Morning Run', 'Gym', 'Protein Intake', 'Track Calories'],
  },
];

export const MOCK_SLEEP_SESSIONS: SleepSession[] = [
  {
    id: '1',
    date: '2026-01-10',
    bedTime: '23:30',
    wakeTime: '07:15',
    duration: 465,
    quality: 4,
    notes: 'Good sleep, felt refreshed',
  },
  {
    id: '2',
    date: '2026-01-09',
    bedTime: '23:00',
    wakeTime: '06:45',
    duration: 465,
    quality: 4,
    notes: '',
  },
  {
    id: '3',
    date: '2026-01-08',
    bedTime: '00:15',
    wakeTime: '07:30',
    duration: 435,
    quality: 3,
    notes: 'Late night, woke up twice',
  },
  {
    id: '4',
    date: '2026-01-07',
    bedTime: '22:45',
    wakeTime: '07:00',
    duration: 495,
    quality: 5,
    notes: 'Excellent sleep quality',
  },
  {
    id: '5',
    date: '2026-01-06',
    bedTime: '23:30',
    wakeTime: '07:45',
    duration: 495,
    quality: 5,
    notes: '',
  },
  {
    id: '6',
    date: '2026-01-05',
    bedTime: '00:00',
    wakeTime: '07:15',
    duration: 435,
    quality: 3,
    notes: 'Too late bedtime',
  },
  {
    id: '7',
    date: '2026-01-04',
    bedTime: '23:00',
    wakeTime: '07:00',
    duration: 480,
    quality: 4,
    notes: 'Regular night',
  },
];

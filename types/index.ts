/**
 * Shared Type Definitions for the App
 * Prevents type safety issues across the application
 */

// Icon type for Lucide React icons
export type LucideIcon = React.FC<{ size?: number; color?: string; strokeWidth?: number }>;

// Category with properly typed icon
export interface CategoryTypedef {
  name: string;
  icon: LucideIcon;
  color: string;
}

// Component-specific types
export interface InputFieldProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  keyboardType?: 'default' | 'number-pad' | 'decimal-pad' | 'numeric' | 'email-address' | 'phone-pad';
  editable?: boolean;
  placeholder?: string;
}

export interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
}

export interface GoalButtonSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export interface AccountInfoCardProps {
  icon: LucideIcon | React.ComponentType<{ size: number; color: string }>;
  label: string;
  value: string | React.ReactNode;
}

export interface SettingItemProps {
  icon: React.ComponentType<{ size: number; color: string }>;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  disabled?: boolean;
}

export interface CalculatorKeypadProps {
  onNumberPress: (digit: string) => void;
  onOperatorPress: (operator: string) => void;
  onEquals: () => void;
  onClear: () => void;
  onBackspace: () => void;
  styles: { [key: string]: any };
  currentTheme: {
    accent: string;
    card: string;
    border: string;
    text: string;
    tertiaryBackground: string;
  };
}

export interface CompletionCellProps {
  completed: boolean;
  onPress: () => void;
  backgroundColor: string;
  style?: any;
}

export interface ProgressCardProps {
  habitId: string;
  habitColor: string;
  onPress?: () => void;
}

export interface NotesViewModalProps {
  visible: boolean;
  notes: any[];
  onClose: () => void;
  onEditNote?: (noteId: string, note: any) => void;
}

// Form validation result type
export interface ValidationResult {
  isValid: boolean;
  message: string;
}

// Event handler types
export interface PressEvent {
  nativeEvent: {
    pageX: number;
    pageY: number;
  };
}

export interface ChartPressEvent {
  nativeEvent: {
    locationX: number;
    locationY: number;
  };
}

// Theme configuration type
export interface ThemeConfig {
  background: string;
  card: string;
  text: string;
  secondaryText: string;
  tertiaryBackground: string;
  border: string;
  accent: string;
}

// Data types with proper typing
export interface TransactionDTO {
  id: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  account?: string;
  date: string;
  notes?: string;
  createdAt?: string;
}

export interface FoodLogDTO {
  id: string;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  date: string;
  servingSize?: string;
  servingUnit?: string;
}

export interface RunSessionDTO {
  id: string;
  date: string;
  duration: number;
  distance: number;
  steps: number;
  calories: number;
  startTime?: string;
  endTime?: string;
  coordinates?: Array<{ latitude: number; longitude: number }>;
}

export interface SleepSessionDTO {
  id: string;
  date: string;
  bedTime: string;
  wakeTime: string;
  duration: number;
  quality?: 'poor' | 'fair' | 'good' | 'excellent';
  notes?: string;
}

export interface WeightProgressDTO {
  id: string;
  weight: number;
  date: string;
  notes?: string;
}

export interface NoteDTO {
  id: string;
  heading: string;
  content: string;
  date: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BudgetDTO {
  id: string;
  category: string;
  limit: number;
  month: number;
  year: number;
  createdAt: string;
  updatedAt: string;
}

// External module types
export interface SharingModule {
  isAvailableAsync: () => Promise<boolean>;
  shareAsync: (uri: string, options?: { mimeType?: string; dialogTitle?: string }) => Promise<void>;
}

export type OptionalSharingModule = SharingModule | null;

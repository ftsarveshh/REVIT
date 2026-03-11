# 🗺️ REVIT Codebase Exploration Map

**Date**: March 11, 2026  
**Purpose**: Complete architectural overview of section components, animations, navigation, and state management

---

## 📋 Table of Contents

1. [Core Architecture](#core-architecture)
2. [Screen/Section Components](#screensection-components)
3. [Navigation & Routing](#navigation--routing)
4. [State Management](#state-management)
5. [Animation Implementation](#animation-implementation)
6. [Modal & Transition System](#modal--transition-system)
7. [Component Hierarchy](#component-hierarchy)
8. [Utilities & Helpers](#utilities--helpers)

---

## 🏗️ Core Architecture

### Tech Stack
- **Framework**: React Native with Expo
- **Navigation**: expo-router (file-based routing)
- **State Management**: React Context (AppProvider + AlertProvider)
- **Animation**: React Native Animated API
- **Theme**: Dynamic theme system (light/dark)

### Main App Entry
- **File**: [app/_layout.tsx](app/_layout.tsx)
- **Provider Stack**: 
  1. `AlertProvider` - Global alert/confirmation dialogs
  2. `AppProvider` - Global app state (habits, food, transactions, sleep, etc.)
  3. `TerritoryAnimationProvider` - Menu expansion animations

---

## 🎯 Screen/Section Components

### Primary Screens (6 tabs)

#### 1. **Home Screen** 📊
- **File**: [app/(tabs)/index.tsx](app/(tabs)/index.tsx)
- **Route**: `/` (default)
- **Purpose**: Dashboard with stats, charts, insights, and quick actions
- **Key Components**:
  - `StatCard` - Quick metric tiles (Habits, Calories, Money, Sleep, Steps, Distance)
  - `ChartCard` - Weekly data visualization
  - `SleepTrackerCard` - Sleep logs and modal
  - `NotesSection` - Daily notes display
  - `YearProgressCard` - Annual progress visualization
  - `InsightCard` - AI-generated insights
- **Modals**:
  - Sleep Tracker Modal (swipe to add/edit sleep sessions)
  - Notes View Modal (view/edit daily notes)
- **Navigation**: Quick links to other sections (tap stat cards)

#### 2. **Habits Screen** 🎯
- **File**: [app/(tabs)/habits.tsx](app/(tabs)/habits.tsx)
- **Route**: `/habits`
- **Purpose**: Habit tracking with multiple visualization options
- **Key Components**:
  - `HabitGrid` - Main container (ref-based imperatives)
  - `HabitCardList` - Option 1 layout (vertical list)
  - `HabitCardTile` - **Option 2 layout** (✨ animated grid with month navigation)
  - Four additional habit visualization options (Options 3-6)
- **Sub-component Features**:
  - **HabitCardTile** (Option 2):
    - Swipe-based month navigation (`<left` = backward, `>` = forward)
    - **Animated transitions** with slide + fade effects
    - Mini 42-day grid (6 rows × 7 columns)
    - Month boundaries with 12-month lookback
    - Click to open `HabitDetailModal`
  - **HabitDetailModal**:
    - 52-week compressed heatmap (52 columns × 7 rows)
    - Week-by-week view with color intensity
    - Edit/delete habit options
    - Gesture-based interactions
  - **DraggableHabitCard** - Reorderable habit items
- **State Management**:
  - `authoritativeMonth` - Single source of truth for month cursor
  - `monthNavState` - Navigation boundaries
  - `displayedMonth` - Clamped to valid range
- **Actions**: Add, edit, delete, reorder, view details

#### 3. **Calories Screen** 🍎
- **File**: [app/(tabs)/calories.tsx](app/(tabs)/calories.tsx)
- **Route**: `/calories`
- **Purpose**: Food/calorie tracking and macro monitoring
- **Key Features**:
  - Search food database (Indian foods preset)
  - Daily calorie summary with macros breakdown
  - Monthly calendar view with calorie status per day
  - Add/edit food logs modal
  - Micronutrients tracking
  - Progress visualization (calories vs goal)
- **Modals**:
  - Add Food Modal (quick add or search)
  - Day Food Modal (view/edit foods for specific day)
- **Data Structure**:
  - `FoodLog`: id, name, calories, protein, carbs, fat, date
  - Daily goal calculated from profile health metrics
  - Macro breakdown with percentages

#### 4. **Money Screen** 💰
- **File**: [app/(tabs)/money.tsx](app/(tabs)/money.tsx)
- **Route**: `/money`
- **Purpose**: Expense tracking and financial management
- **Key Features**:
  - Monthly expense overview
  - Budget management per category
  - Expense pie chart
  - Category-based filtering
  - Export functionality
- **Modals**:
  - Add Transaction Modal
  - Budget Configuration Modal
  - Money Export Modal (CSV/Table preview)
- **Data Structure**:
  - `Transaction`: id, amount, type (income/expense), category, date, notes
  - `Budget`: category, limit, spent amount

#### 5. **Territory Screen** 🗺️
- **File**: [app/(tabs)/territory.tsx](app/(tabs)/territory.tsx)
- **Route**: `/territory`
- **Purpose**: GPS tracking for running distance and territory capture
- **Key Features**:
  - Trail view (GPS map visualization)
  - Territory view (calculated territory in km²)
  - Real-time stats (distance, steps, calories)
  - Run session tracking
  - Reset/clear functionality
- **Data Structure**:
  - `RunSession`: id, distance, steps, calories, duration, date, gpsCoordinates
  - Territory calculated as `distance × 0.15 = km²`

#### 6. **Profile Screen** 👤
- **File**: [app/(tabs)/profile.tsx](app/(tabs)/profile.tsx)
- **Route**: `/profile`
- **Purpose**: User profile, health metrics, and app settings
- **Key Features**:
  - BMI, BMR, TDEE calculations
  - Daily calorie and macro targets
  - Weight goal timeline
  - Advanced metrics (water, protein, physical age)
  - Appearance settings (theme, grid shape)
  - Unit preferences (temperature, distance, weight)
  - Currency configuration
  - Money/data export
- **Modals**:
  - Edit Profile Modal (personal info, fitness goals)
  - Settings Panel
  - Money Export/Preview
- **Data Structure**:
  - `UserProfile`: name, email, weight, height, age, gender, fitnessGoal, activityLevel, etc.

---

## 🧭 Navigation & Routing

### File-Based Routing (expo-router)

```
app/
├── _layout.tsx              → Root layout with Providers & Stack
├── (tabs)/                  → Tab-based navigation group
│   ├── _layout.tsx          → Tab layout with animated tab bar
│   ├── index.tsx            → Home screen
│   ├── habits.tsx           → Habits screen
│   ├── calories.tsx         → Calories screen
│   ├── money.tsx            → Money screen
│   ├── territory.tsx        → Territory screen
│   ├── settings.tsx         → Settings screen (if exists)
│   └── profile.tsx          → Profile screen
├── +not-found.tsx           → 404 fallback
└── components/
    └── EditProfileModal.tsx → Shared modal component
```

### Tab Bar Configuration
- **File**: [app/(tabs)/_layout.tsx](app/(tabs)/_layout.tsx)
- **Custom Component**: `AnimatedTabBar` (with expansion/collapse animations)
- **Tabs**:
  1. **Territory** (MapPin icon) - Run tracking & territory
  2. **Calories** (Apple icon) - Food logging
  3. **Home** (Home icon) - Dashboard (centered)
  4. **Money** (Wallet icon) - Expense tracking
  5. **Habits** (CheckSquare icon) - Habit tracking
  6. **Settings** (Settings icon) - App configuration

### Navigation Patterns

#### Static Navigation (Direct Routes)
```typescript
// From Home screen
router.push('/(tabs)/habits')         // Go to habits
router.push('/(tabs)/calories')       // Go to calories
router.push('/(tabs)/money')          // Go to money
router.push('/(tabs)/territory?view=territories')  // Territory with param
```

#### Modal/Sheet Navigation
- **React Native Modals** (not routes)
- Examples: Sleep modal, Add Food modal, Edit Habit modal
- Controlled via state: `visible` prop on `<Modal>` component
- Dismiss with `onRequestClose` callback

#### Deep Navigation
- Uses query parameters to set initial view
- Example: `?view=territories` for territory screen
- Extracted via `useLocalSearchParams()` from expo-router

---

## 💾 State Management

### Global State (AppProvider)
**File**: [providers/AppProvider.tsx](providers/AppProvider.tsx)

#### Core State Variables
```typescript
// Habit management
const [habits, setHabits] = useState<Habit[]>()
const [habitLogs, setHabitLogs] = useState<HabitLog[]>()

// Food tracking
const [foodLogs, setFoodLogs] = useState<FoodLog[]>()

// Financial tracking
const [transactions, setTransactions] = useState<Transaction[]>()
const [budgets, setBudgets] = useState<Budget[]>()

// Fitness tracking
const [runSessions, setRunSessions] = useState<RunSession[]>()
const [sleepSessions, setSleepSessions] = useState<SleepSession[]>()

// Health & profile
const [weightProgress, setWeightProgress] = useState<WeightProgressEntry[]>()
const [userProfile, setUserProfile] = useState<UserProfile>()

// UI state
const [theme, setTheme] = useState<ThemeType>('dark')
const [gridShape, setGridShape] = useState<'rounded_square' | 'circle'>()

// Localization
const [temperatureUnit, setTemperatureUnit] = useState<'C' | 'F'>()
const [distanceUnit, setDistanceUnit] = useState<'km' | 'miles'>()
const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>()
const [currencySymbol, setCurrencySymbol] = useState<'₹' | '$' | '€' | '¥' | '£'>()
```

#### Exported Functions
```typescript
// Habit operations
getTodayCompletedHabitsCount()
getWeekHabitData()
addHabitLog(habitId, date, completed)
removeHabitLog(habitId, date)

// Calorie operations
getTodayFoodLogs()
getDayFoodLogs(day, month, year)
addFoodLog(food)
removeFoodLog(foodId)
updateFoodLog(foodId, updatedFood)
calculateDailyCalorieTarget()
getCalorieStatus(day, month, year)
getWeekCalorieData()

// Sleep operations
addSleepSession(session)
updateSleepSession(id, session)
removeSleepSession(id)
getTodaySleepHours()

// Financial operations
addTransaction(transaction)
removeTransaction(id)
getMonthlyExpense()
getMonthlyIncome()

// Profile & health
getHealthMetrics()
calculateBMI()
getWeightGoalTimeline()
getHealthRecommendations()
```

### Local Modal State
Each modal manages its own state:
```typescript
// Sleep modal
const [showSleepModal, setShowSleepModal] = useState(false)

// Add food modal
const [showAddModal, setShowAddModal] = useState(false)
const [newFood, setNewFood] = useState({ name: '', calories: '', ... })

// Day modal
const [showDayModal, setShowDayModal] = useState(false)
const [selectedDay, setSelectedDay] = useState<number | null>(null)
```

### Section Transition State
In **HabitCardTile** (Option 2):
```typescript
// Month navigation state
const [authoritativeMonth, setAuthoritativeMonth] = useState<string>()
const displayedMonth = clampMonth(authoritativeMonth, minMonth, maxMonth)

// Animation state for transitions
const prevMonthRef = useRef<string>(displayedMonth)
const animatedTranslateX = useRef(new Animated.Value(0)).current
const animatedOpacity = useRef(new Animated.Value(1)).current
```

---

## ✨ Animation Implementation

### 1. **Month Swipe Animations** (Habit Card - Option 2)

**File**: [components/HabitCardTile.tsx](components/HabitCardTile.tsx)  
**Lines**: ~60-120

#### Animation Trigger
```typescript
useEffect(() => {
  const prevMonth = prevMonthRef.current
  
  if (displayedMonth !== prevMonth) {
    const isGoingBackward = displayedMonth < prevMonth
    
    // Animate from opposite direction
    Animated.parallel([
      Animated.timing(animatedTranslateX, {
        toValue: 0,
        duration: 200,  // Optimized for snappy feel
        useNativeDriver: true,
      }),
      Animated.timing(animatedOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start()
    
    prevMonthRef.current = displayedMonth
  }
}, [displayedMonth])
```

#### Animation Properties
- **Type**: Slide + Fade
- **Duration**: 200ms (optimized, reduced from 300ms)
- **Slide Distance**: 40px (reduced from 80px for quicker transitions)
- **Direction**: 
  - RIGHT swipe (going backward) → Slide from RIGHT
  - LEFT swipe (going forward) → Slide from LEFT
- **Hardware Acceleration**: `useNativeDriver: true` (60fps)

#### Animated View Wrapper
```typescript
<Animated.View
  style={{
    transform: [{ translateX: animatedTranslateX }],
    opacity: animatedOpacity,
  }}
>
  {/* Grid content */}
</Animated.View>
```

### 2. **Tab Bar Expansion Animations**

**File**: [src/components/AnimatedTabBar.tsx](src/components/AnimatedTabBar.tsx)  
**Purpose**: Menu expansion/collapse with item fadeIn/slideUp

#### Animation State
```typescript
// Separate animation values for each menu option
const territoryExpandedOpacityValues = [/* 5 animated values */]
const territoryExpandedTranslateYValues = [/* 5 animated values */]
const caloriesExpandedOpacityValues = [/* 5 animated values */]
// ... etc for other tabs
```

#### Expansion Pattern
- **Trigger**: Tap on tab button
- **Action**: Expand menu to show 5 options + Back button
- **Animation**: Parallel opacity fade-in + translateY slide-up
- **Duration**: ~300ms with easing
- **Collapse**: Reverse animation

### 3. **Sleep Tracker Modal Animation**

**File**: [components/SleepTrackerCard.tsx](components/SleepTrackerCard.tsx)  
**Animation Type**: Modal `animationType="slide"`

### 4. **Navigation Transitions**

**Type**: Implicit (handled by expo-router)
- Default: Platform-appropriate slide transition on iOS, fade on Android
- Controlled by Stack screen options if customized

---

## 🪟 Modal & Transition System

### Modal Hierarchy

#### 1. **Sleep Tracker Modal** (Home Screen)
- **Component**: Built into `SleepTrackerCard`
- **Trigger**: Tap sleep stat or "Add Sleep" button
- **Content**:
  - Time pickers (bed time, wake time)
  - Quality slider (1-5)
  - Notes input
  - Add/Update/Delete buttons
- **State**: `showSleepModal` (local to Home screen)

#### 2. **Habit Detail Modal** (Habits Screen)
- **Component**: [components/HabitDetailModal.tsx](components/HabitDetailModal.tsx)
- **Trigger**: Tap on habit card in grid
- **Content**:
  - Habit info (name, color, streak)
  - 52-week heatmap (compressed grid)
  - Month/week navigation
  - Edit/delete actions
- **Features**:
  - Pan responder for swipe gestures
  - Blur background (expo-blur)
  - Scrollable content
- **State**: Passed via props from HabitGrid

#### 3. **Add/Edit Habit Modal** (Habits Screen)
- **Component**: Inside `HabitGrid`
- **Trigger**: "+" button in header or edit from detail modal
- **Content**:
  - Habit name input
  - Color picker (15 color presets)
  - Icon selector
  - Frequency settings
- **State**: Managed by HabitGrid ref

#### 4. **Add Food Modal** (Calories Screen)
- **Component**: Built into `CaloriesScreen`
- **Trigger**: "+" button or search result selection
- **Content**:
  - Food name (auto-filled or manual)
  - Calories, protein, carbs, fat inputs
  - Quantity/serving size
  - Add to food log button
- **State**: `showAddModal`, `newFood`, `editingFoodId`

#### 5. **Day Food Modal** (Calories Screen)
- **Component**: Built into `CaloriesScreen`
- **Trigger**: Tap on calendar day
- **Content**:
  - Foods logged for that day
  - Calorie summary for day
  - Edit/delete individual foods
- **State**: `showDayModal`, `selectedDay`

#### 6. **Edit Profile Modal** (Profile Screen)
- **Component**: [app/components/EditProfileModal.tsx](app/components/EditProfileModal.tsx)
- **Trigger**: "Edit Profile" button
- **Content**:
  - Name, email, age, gender
  - Weight, height, target weight
  - Fitness goal, activity level
  - Plan selection
- **State**: `visible` prop controlled externally

#### 7. **Settings Panel** (Profile Screen)
- **Component**: Local state within profile screen
- **Trigger**: Settings button
- **Content**:
  - Theme toggle (light/dark)
  - Grid shape (rounded square vs circle)
  - Unit preferences
  - Currency selection
  - Notification settings

#### 8. **Notes View Modal** (Home Screen)
- **Component**: [components/NotesViewModal.tsx](components/NotesViewModal.tsx)
- **Trigger**: Tap on note or "View" button
- **Content**:
  - Note text display
  - Edit/delete options
  - Timestamp
- **State**: `showNotesModal`, `editingNoteFromHistory`

### Modal Patterns

#### Controlled via State
```typescript
<Modal
  visible={showAddModal}
  animationType="slide"  // or "fade", "none"
  transparent={true}
  onRequestClose={() => setShowAddModal(false)}
>
  {/* Modal content */}
</Modal>
```

#### Transition Types
- `slide` - Slide from bottom (default for iOS)
- `fade` - Fade in/out
- `none` - Instant appearance

#### Dismiss Methods
1. **Close button** - Tap X or back button
2. **onRequestClose** - Android back gesture
3. **Outside tap** - Might close depending on component

---

## 🎯 Component Hierarchy

### Screen Level
```
Home (index.tsx)
├── StatCard (4x2 grid)
├── ChartCard (Weekly trends)
├── SleepTrackerCard (with modal)
├── NotesSection
├── NotesViewModal (overlay)
├── YearProgressCard
├── InsightCard
└── ScrollView (contentContainer)

Habits (habits.tsx)
├── HabitGrid (controller)
│   ├── HabitCardList (Option 1)
│   ├── HabitCardTile (Option 2) ✨ ANIMATED
│   │   ├── Animated.View (slide + fade)
│   │   ├── Mini grid (6×7)
│   │   └── Month nav buttons
│   ├── Option 3-6 (other layouts)
│   ├── HabitDetailModal
│   │   ├── CompressedHeatmapGrid (52×7)
│   │   ├── ScrollView (content)
│   │   └── Edit/Delete buttons
│   ├── AddHabitModal
│   │   ├── TextInput (name)
│   │   ├── ColorPicker (15 options)
│   │   └── IconSelector
│   └── ReorderableHabitItem (edit mode)

Calories (calories.tsx)
├── SearchBar
├── FoodSearchResults (from database)
├── SummaryCard (today's calories)
├── MacroCard (breakdown)
├── MicroCard (nutrients)
├── CalendarGrid (month view)
├── FoodCard (today's foods)
├── AddFoodModal
│   ├── FoodNameInput
│   ├── MacroInputs (P/C/F)
│   └── ActionButtons
├── DayFoodModal
│   └── DayFoodCard (list)
└── ScrollView

Money (money.tsx)
├── MonthlyOverview
├── CategoryBreakdown
├── PieChart
├── BudgetCard
├── TransactionList
├── AddTransactionModal
├── BudgetModal
└── ExportModal

Territory (territory.tsx)
├── MapView (placeholder)
├── ViewToggle (Trail/Territory)
├── StatsCard
├── RunSession (list & tracking)
└── TerritoryInfoCard

Profile (profile.tsx)
├── ProfileCard
├── HealthMetricsSection
│   ├── BMI, BMR, TDEE
│   ├── MacroTargets
│   └── WeightGoalTimeline
├── AdvancedMetricsSection
│   ├── Water intake
│   ├── Protein intake
│   └── Physical age
├── SettingsSection
│   ├── ThemeToggle
│   ├── GridShapeToggle
│   ├── UnitPreferences
│   └── CurrencySelector
└── EditProfileModal
```

### Reusable Components
```
components/
├── StatCard - Quick metric tile
├── ChartCard - Chart visualization
├── InsightCard - AI insight display
├── HabitGrid - Habit display controller
├── HabitCardTile - Individual habit card with month nav
├── HabitCardList - Alternative habit layout
├── HabitDetailModal - Expanded habit view
├── HabitCardTile - Mini grid (6×7)
├── CompletionCell - Single day completion toggle
├── DraggableHabitCard - Reorderable item
├── SleepTrackerCard - Sleep tracking component
├── NotesSection - Notes display
├── NotesViewModal - Note detail view
├── ExpensesPieChart - Financial chart
├── ProgressCard - Progress visualization
├── YearProgressCard - Annual progress
├── CalculatorKeypad - Calculator UI
├── AlertDialog - Confirmation dialog
└── ThemedNotification - Toast notifications
```

---

## 🔧 Utilities & Helpers

### Date/Time Utilities ([utilities/dateUtils.ts](utilities/dateUtils.ts))
```typescript
getTodayDate()           → "2026-03-11"
getCurrentMonthYear()    → { month: 3, year: 2026 }
getCurrentDay()          → 11
getCurrentTimestamp()    → ISO timestamp
getMonthName(month)      → "March"
getDaysInMonth()         → 31
addDays(date, count)     → new date
```

### Month Navigation ([utilities/monthNavigationUtils.ts](utilities/monthNavigationUtils.ts))
```typescript
getCurrentMonth()           → "2026-03"
getMinAllowedMonth()        → "2025-03" (12 months back)
addMonths(month, delta)     → "2026-04"
clampMonth(month, min, max) → clamped month
compareMonths(a, b)         → -1|0|1
initializeMonthNavigation() → { minMonth, maxMonth, currentMonth }
```

### Monthly Indicators ([utilities/monthlyIndicatorUtils.ts](utilities/monthlyIndicatorUtils.ts))
```typescript
getMonthlyIncome()    → sum of income transactions
getMonthlyExpense()   → sum of expense transactions
getMonthlyDistance()  → total distance from runs
getMonthlySteps()     → total steps from runs
```

### Month Cache Manager ([utilities/monthCacheManager.ts](utilities/monthCacheManager.ts))
```typescript
getMonthCacheManager()  → cache instance
getPreloadQueue()       → preload strategy for months
```

### Health Calculations ([utilities/healthCalculations.ts](utilities/healthCalculations.ts))
```typescript
calculateBMI(weight, height)              → BMI value
calculateBMR(weight, height, age, gender) → Basal metabolic rate
calculateTDEE(bmr, activityLevel)         → Daily energy expenditure
calculateDailyCalorieTarget()             → Goal calories/day
calculateMacronutrients(calories)         → { protein, carbs, fat }
getHealthMetrics()                        → { bmi, bmr, tdee, ... }
getHealthRecommendations(metrics)         → Array of recommendations
calculateWaterIntakeRecommendation()      → Liters/day
calculateProteinIntake(weight, goal)      → Grams/day
getPhysicalAge()                          → Estimated physical age
calculateWeightGoalTimeline()              → { weeks, pace, timeline }
getPlanDetails(plan)                       → Plan specs & benefits
```

### Export Service ([utilities/exportService.ts](utilities/exportService.ts))
```typescript
exportMoneyDataToFile()      → Export transactions as CSV
getFormattedMoneyTableText() → Formatted table preview
```

### Performance Monitoring ([utilities/performanceHook.ts](utilities/performanceHook.ts))
```typescript
usePerformance()  → Monitor render performance
```

### Safe Math Evaluator ([utilities/safeMathEvaluator.ts](utilities/safeMathEvaluator.ts))
```typescript
evaluateExpression(expr) → Safely evaluate math expressions
```

### Notification Service ([utilities/notificationService.ts](utilities/notificationService.ts))
```typescript
shouldShowMoneyReminder()   → Check reminder timing
getMoneyReminderMessage()   → Generate reminder message
getLastReminderTime()       → Last reminder timestamp
updateLastReminderTime()    → Update reminder state
```

---

## 🎞️ Section Transition Flow

### Example: Home → Habits → Detail Modal → Back

#### Step 1: Home to Habits
```typescript
// User taps "Habits" stat card or tab
router.push('/(tabs)/habits')
// expo-router performs platform-appropriate transition
```

#### Step 2: Habits Screen Mounts
- HabitGrid component initializes
- Selects display option (Option 2 = HabitCardTile)
- Renders habit cards with month navigation

#### Step 3: User Taps Habit Card
```typescript
// In HabitCardTile
<TouchableOpacity onPress={() => onPress(habit)}>
  {/* habit card */}
</TouchableOpacity>

// Calls onPress from HabitGrid
const openDetailModal = (habit: Habit) => {
  setSelectedHabit(habit)
  setShowDetailModal(true)
}
```

#### Step 4: Detail Modal Opens
- State updates: `setShowDetailModal(true)`
- React re-renders: `<HabitDetailModal visible={true}>`
- Modal slides up with content

#### Step 5: User Interacts in Modal
- Swipe through weeks on heatmap
- Tap to edit/delete habit
- Modal dispatch event up to parent (HabitGrid)

#### Step 6: Close Detail Modal
```typescript
// User taps X button
onClose={() => setShowDetailModal(false)}
// Modal slides down
// Focus returns to HabitGrid
```

#### Step 7: Navigate Back to Home
```typescript
// Swipe right on iOS or back gesture on Android
// Or tap Home tab
router.push('/(tabs)/index')
// HabitGrid unmounts, state preserved in AppProvider
```

### State Preservation During Transitions
- **AppProvider**: GlobalState persists across screens
- **Modal State**: Local state in component (lost on unmount)
- **Scroll Position**: NOT persisted (resets on navigation)
- **Month Cursor**: Preserved via `authoritativeMonth` in HabitCardTile

---

## 🔍 Key Implementation Notes

### Animation Timing
- **Habit month swipe**: 200ms (optimized from 300ms)
- **Tab expansion**: ~300ms (implicit)
- **Modal appearance**: Platform default (300-400ms)

### Performance Optimizations
1. **useNativeDriver: true** for animations (GPU-accelerated)
2. **useMemo** in HabitCardTile to prevent unnecessary recalculations
3. **useCallback** for gesture handler closures
4. **React.memo** for child components
5. **Month caching** to preload adjacent months

### Gesture Recognition
- **Swipe threshold**: 20px minimum
- **Velocity threshold**: 0.5 px/ms
- **PanResponder** for gesture capture in habit cards

### Theme System
- Global theme selection (light/dark)
- THEME_CONFIG object with color palette
- Applied via `useApp()` hook in every screen
- Dynamically updates all components with `backgroundColor: currentTheme.background`

---

## 📦 Repository Pattern

The app uses repository pattern for data management:
- [repositories/HabitRepository.ts](repositories/HabitRepository.ts)
- [repositories/FoodRepository.ts](repositories/FoodRepository.ts)
- [repositories/TransactionRepository.ts](repositories/TransactionRepository.ts)
- [repositories/RunRepository.ts](repositories/RunRepository.ts)
- [repositories/SleepRepository.ts](repositories/SleepRepository.ts)
- [repositories/UserProfileRepository.ts](repositories/UserProfileRepository.ts)
- [repositories/WeightProgressRepository.ts](repositories/WeightProgressRepository.ts)
- [repositories/NoteRepository.ts](repositories/NoteRepository.ts)

Each repository abstracts CRUD operations and data storage (AsyncStorage/local DB).

---

## 🎓 Summary

### Screens: 6 Main tabs
1. Home - Dashboard
2. Habits - Tracking with **4 view options** (Option 2 has animations)
3. Calories - Food logging
4. Money - Expense tracking
5. Territory - GPS/running
6. Profile - Settings & health metrics

### Navigation: expo-router
- File-based routing in `app/(tabs)/`
- Tab bar with custom animated menu (AnimatedTabBar)
- Modals for detailed views and actions

### Animations: 2 Main types
1. **Month swipe** in HabitCardTile (slide + fade, 200ms)
2. **Tab expansion** in AnimatedTabBar (opacity + translateY)

### State: AppProvider + Local
- Global: habits, foods, transactions, sleep, profile
- Local: modals, form inputs, navigation mode

### Modals: 8 Total
- Sleep, Habit Detail, Add Habit, Add Food, Day Food, Edit Profile, Settings, Notes View

---

**Generated**: March 11, 2026  
**Last Updated**: As of current codebase scan  
**Status**: Comprehensive exploration complete

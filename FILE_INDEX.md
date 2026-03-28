# 📁 REVIT File Structure Index

**Date**: March 11, 2026  
**Purpose**: Quick file reference guide with descriptions

---

## 🎯 Quick Navigation Shortcuts

### Section Components (Screens)
- 🏠 **Home**: [app/(tabs)/index.tsx](app/(tabs)/index.tsx)
- 🎯 **Habits**: [app/(tabs)/habits.tsx](app/(tabs)/habits.tsx)
- 🍎 **Calories**: [app/(tabs)/calories.tsx](app/(tabs)/calories.tsx)
- 💰 **Money**: [app/(tabs)/money.tsx](app/(tabs)/money.tsx)
- 🗺️ **Territory**: [app/(tabs)/territory.tsx](app/(tabs)/territory.tsx)
- 👤 **Profile**: [app/(tabs)/profile.tsx](app/(tabs)/profile.tsx)

### Key Component Files
- ✨ **Habit Card with Animation**: [components/HabitCardTile.tsx](components/HabitCardTile.tsx)
- 🧲 **Habit Grid Controller**: [components/HabitGrid.tsx](components/HabitGrid.tsx)
- 📋 **Habit Detail Modal**: [components/HabitDetailModal.tsx](components/HabitDetailModal.tsx)
- 😴 **Sleep Tracker**: [components/SleepTrackerCard.tsx](components/SleepTrackerCard.tsx)
- 🎬 **Animated Tab Bar**: [src/components/AnimatedTabBar.tsx](src/components/AnimatedTabBar.tsx)

### Providers (State Management)
- 🌍 **Global App State**: [providers/AppProvider.tsx](providers/AppProvider.tsx)
- ⚠️ **Alert/Dialog Context**: [providers/AlertProvider.tsx](providers/AlertProvider.tsx)
- 🧲 **Menu Animation Context**: [src/providers/TerritoryAnimationProvider.tsx](src/providers/TerritoryAnimationProvider.tsx)

### Key Utilities
- 📅 **Date/Time Utilities**: [utilities/dateUtils.ts](utilities/dateUtils.ts)
- 📆 **Month Navigation**: [utilities/monthNavigationUtils.ts](utilities/monthNavigationUtils.ts)
- 💾 **Month Cache Manager**: [utilities/monthCacheManager.ts](utilities/monthCacheManager.ts)
- 📊 **Monthly Indicators**: [utilities/monthlyIndicatorUtils.ts](utilities/monthlyIndicatorUtils.ts)
- 🏥 **Health Calculations**: [utilities/healthCalculations.ts](utilities/healthCalculations.ts)

---

## 📊 Complete File Tree

```
app/
├── _layout.tsx                          → Root layout, provider setup
├── +not-found.tsx                       → 404 page
│
├── (tabs)/                              → Tab-based navigation group
│   ├── _layout.tsx                      → Tab bar config + AnimatedTabBar
│   ├── index.tsx                        → HOME SCREEN 🏠
│   ├── habits.tsx                       → HABITS SCREEN 🎯
│   ├── calories.tsx                     → CALORIES SCREEN 🍎
│   ├── money.tsx                        → MONEY SCREEN 💰
│   ├── territory.tsx                    → TERRITORY SCREEN 🗺️
│   ├── profile.tsx                      → PROFILE SCREEN 👤
│   └── settings.tsx                     → SETTINGS SCREEN ⚙️
│
└── components/
    └── EditProfileModal.tsx             → Shared profile edit modal

components/                              → Reusable UI components
├── HabitGrid.tsx                        → Habit display controller
├── HabitCardTile.tsx                    → ✨ Option 2 with animations
├── HabitCardList.tsx                    → Option 1 (vertical list)
├── HabitDetailModal.tsx                 → Habit detail view
├── DraggableHabitCard.tsx               → Reorderable habit item
├── CompletionCell.tsx                   → Single day cell
├── SleepTrackerCard.tsx                 → Sleep tracking UI
├── NotesSection.tsx                     → Notes display
├── NotesViewModal.tsx                   → Note detail modal
├── StatCard.tsx                         → Quick stat tile
├── ChartCard.tsx                        → Chart visualization
├── InsightCard.tsx                      → AI insight display
├── ProgressCard.tsx                     → Progress visualization
├── YearProgressCard.tsx                 → Annual progress
├── ExpensesPieChart.tsx                 → Financial chart
├── CalculatorKeypad.tsx                 → Calculator UI
├── AlertDialog.tsx                      → Confirmation dialog
└── ThemedNotification.tsx               → Toast notification

providers/
├── AppProvider.tsx                      → 🌍 GLOBAL STATE
│   ├── Habits, logs, transactions
│   ├── Food logs, sleep sessions
│   ├── User profile, weight progress
│   ├── Theme, units, currency config
│   └── All business logic
│
└── AlertProvider.tsx                    → ⚠️ Alert/Dialog system

src/
├── animations/                          → (empty, implicit animations)
│
├── components/
│   └── AnimatedTabBar.tsx               → 🧲 Tab menu expansion
│
├── providers/
│   └── TerritoryAnimationProvider.tsx   → Menu state management
│
├── screens/                             → (Advanced game screens)
│   ├── Analytics/
│   ├── Community/
│   ├── Goals/
│   ├── Home/
│   ├── MyRun/
│   ├── MyTerritory/
│   ├── PostActivity/
│   └── Profile/
│
├── hooks/
├── db/                                  → Database models
├── mock-data/                           → Test data
├── theme/                               → Theme definitions
└── ui-kit/                              → Base UI components
    └── navigation/

utilities/
├── dateUtils.ts                         → 📅 Date/time helpers
├── monthNavigationUtils.ts              → 📆 Month navigation logic
├── monthCacheManager.ts                 → 💾 Month caching strategy
├── monthlyIndicatorUtils.ts             → 📊 Monthly aggregations
├── healthCalculations.ts                → 🏥 Health/fitness math
├── exportService.ts                     → 📤 Export functionality
├── notificationService.ts               → 🔔 Reminder logic
├── performanceHook.ts                   → ⚡ Performance monitoring
├── weeklyGridCalculator.ts              → 📈 Weekly calculations
└── safeMathEvaluator.ts                 → 🔢 Math expression parser

repositories/
├── HabitRepository.ts                   → Habit CRUD
├── FoodRepository.ts                    → Food log CRUD
├── TransactionRepository.ts             → Transaction CRUD
├── RunRepository.ts                     → Run session CRUD
├── SleepRepository.ts                   → Sleep session CRUD
├── UserProfileRepository.ts             → Profile CRUD
├── WeightProgressRepository.ts          → Weight tracking CRUD
└── NoteRepository.ts                    → Notes CRUD

constants/
├── foodDatabase.ts                      → 🍎 Indian food library
└── habitEmojis.ts                       → 😊 Emoji mappings

types/
├── index.ts                             → TypeScript interfaces

providers/
├── AlertProvider.tsx                    → Alert system

.github/
└── copilot-instructions.md              → AI assistant config

Root Config Files
├── app.json                             → Expo configuration
├── babel.config.js                      → Babel transformer config
├── eslint.config.js                     → ESLint rules
├── expo-env.d.ts                        → TypeScript env types
├── global.css                           → Global styles
├── tsconfig.json                        → TypeScript config
├── package.json                         → Dependencies

Documentation (Exploration Maps)
├── CODEBASE_EXPLORATION_MAP.md          → 📋 Full architecture guide
├── ANIMATION_REFERENCE.md               → ✨ Animation details
├── ANIMATION_DEPLOYMENT_READY.md        → ✅ Animation status
├── ANIMATION_FEATURE_COMPLETE.md        → 🎉 Animation implementation
├── ANIMATION_SUMMARY.md                 → 📝 Quick animation summary
└── [50+ other documentation files]      → Various feature docs
```

---

## 🏠 SCREEN: Home (index.tsx)

**File**: [app/(tabs)/index.tsx](app/(tabs)/index.tsx)  
**Route**: `/` (default tab)  
**Size**: ~900 lines

### Components Used
```
HomeScreen
├── ScrollView (content)
├── Header
│   └── Greeting + Slogan
├── StatsGrid
│   ├── StatCard × 6 (Habits, Calories, Money, Sleep, Steps, Distance)
├── ChartCard × 3 (Habit, Calorie, Spending weekly trends)
├── SleepTrackerCard (with modal)
│   └── SleepTrackerModal (manage sleep sessions)
├── NotesSection (display notes)
├── NotesViewModal (view note details)
├── YearProgressCard
├── InsightCard
└── ScrollView footer
```

### Key Exports
```typescript
export default function HomeScreen()
```

### State
```typescript
showSleepModal       → Control sleep modal visibility
showNotesModal       → Control notes modal visibility
editingNoteFromHistory → Track note being edited
```

### Navigation Actions
```typescript
handleHabitsPress()  → router.push('/(tabs)/habits')
handleCaloriesPress()→ router.push('/(tabs)/calories')
handleSpentPress()   → router.push('/(tabs)/money')
handleSleepPress()   → setShowSleepModal(true)
```

---

## 🎯 SCREEN: Habits (habits.tsx)

**File**: [app/(tabs)/habits.tsx](app/(tabs)/habits.tsx)  
**Route**: `/habits`  
**Size**: ~40 lines (simple wrapper)

### Components Used
```
HabitsScreen
├── Header
│   ├── "Habit" title
│   └── Buttons (sort, add)
└── HabitGrid (ref-controlled)
    ├── HabitCardList (Option 1)
    ├── HabitCardTile (Option 2) ✨ ANIMATED
    ├── Options 3-6
    ├── HabitDetailModal
    ├── AddHabitModal
    └── ReorderableHabitItem (edit mode)
```

### Key Exports
```typescript
export default function HabitsScreen()
```

### State
```typescript
habitGridRef → Ref to HabitGrid for imperative calls
```

### Imperative Methods
```typescript
habitGridRef.current?.toggleReorderMode()  → Edit order
habitGridRef.current?.openAddModal()       → Add habit
```

---

## 🍎 SCREEN: Calories (calories.tsx)

**File**: [app/(tabs)/calories.tsx](app/(tabs)/calories.tsx)  
**Route**: `/calories`  
**Size**: ~1000 lines

### Main Content
```
CaloriesScreen
├── Header + Search bar
├── SummaryCard (today's calories)
│   ├── Macro breakdown (P/C/F)
│   └── Progression bar
├── MacroCard (detailed breakdown)
├── MicroCard (nutrients)
├── CalendarGrid (month view)
│   └── Tap day → ShowDayModal
├── FoodCard (today's foods)
│   └── Tap food → Edit
├── AddFoodModal
│   ├── FoodNameInput
│   ├── MacroInputs (P/C/F)
│   └── ActionButtons
├── DayFoodModal
│   └── DayFoodCard (list)
└── ScrollView
```

### Key Exports
```typescript
export default function CaloriesScreen()
```

### State
```typescript
searchQuery              → Food search input
showAddModal            → Control add/edit modal
showDayModal            → Control day view modal
showDayFoodSearchModal  → Control day food search
selectedDay             → Selected calendar day
editingFoodId           → Food being edited
newFood                 → Form data for new/edited food
```

### Data Calculations
```typescript
dailyGoal               → Target calories/day (from profile)
todayFoods             → Foods logged for today
totalCalories          → Sum of today's foods
caloriesRemaining      → dailyGoal - totalCalories
totalProtein/Carbs/Fat → Macro totals
```

---

## 💰 SCREEN: Money (money.tsx)

**File**: [app/(tabs)/money.tsx](app/(tabs)/money.tsx)  
**Route**: `/money`  
**Size**: ~600 lines

### Main Content
```
MoneyScreen
├── Header
├── MonthlyOverview
│   ├── Income
│   ├── Expense
│   └── Net savings
├── BudgetCard (per category)
├── PieChart (category breakdown)
├── TransactionList
│   └── Tap → Edit/delete
├── AddTransactionModal
├── BudgetConfigModal
└── ExportModal (CSV preview)
```

### Key Exports
```typescript
export default function MoneyScreen()
```

### State
```typescript
showAddModal      → Control add transaction modal
showBudgetModal   → Control budget config
showExportModal   → Control export preview
selectedCategory  → Filter by category
newTransaction    → Form data
```

---

## 🗺️ SCREEN: Territory (territory.tsx)

**File**: [app/(tabs)/territory.tsx](app/(tabs)/territory.tsx)  
**Route**: `/territory`  
**Size**: ~700 lines

### Main Content
```
TerritoryScreen
├── Header
├── ViewToggle (Trail / Territory)
├── MapView (placeholder)
├── StatsCard
│   ├── Total territory km²
│   └── Week territory km²
├── TerritoryInfoCard (gamification)
├── RunSessionTracker
│   ├── Real-time distance
│   ├── Steps count
│   ├── Calories burned
│   └── Duration
└── OverlayStats (tracking mode)
```

### Key Exports
```typescript
export default function TerritoryScreen()
```

### State
```typescript
mapView                → 'trail' | 'territory'
showAddRunModal       → Control add run modal
runStats              → Current session stats
```

### Calculations
```typescript
totalTerritory        → sum(distance * 0.15)
weekTerritory         → week's territory sum
```

---

## 👤 SCREEN: Profile (profile.tsx)

**File**: [app/(tabs)/profile.tsx](app/(tabs)/profile.tsx)  
**Route**: `/profile`  
**Size**: ~900 lines

### Main Content
```
ProfileScreen
├── Header
├── ProfileCard (user info)
├── HealthMetricsSection
│   ├── BMI, BMR, TDEE
│   ├── MacroTargets
│   └── WeightGoalTimeline
├── AdvancedMetricsSection
│   ├── Water intake
│   ├── Protein intake
│   ├── Physical age
│   └── Daily calorie target
├── SettingsSection
│   ├── ThemeToggle
│   ├── GridShapeToggle
│   ├── UnitPreferences
│   └── CurrencySelector
├── EditProfileModal
└── MoneyExportModal
```

### Key Exports
```typescript
export default function ProfileScreen()
```

### State
```typescript
showEditModal    → Control edit profile modal
showMoneyExport  → Control export modal
profileFormData  → Edit form state
```

---

## ✨ COMPONENT: HabitCardTile (ANIMATED)

**File**: [components/HabitCardTile.tsx](components/HabitCardTile.tsx)  
**Size**: ~400 lines  
**Features**: Month swipe animation ✨

### Animation Code
```typescript
// Lines 75-130: Animation setup & trigger

// Animation state
const animatedTranslateX = useRef(new Animated.Value(0)).current
const animatedOpacity = useRef(new Animated.Value(1)).current
const prevMonthRef = useRef<string>(displayedMonth)

// useEffect trigger
useEffect(() => {
  const isGoingBackward = displayedMonth < prevMonth
  
  // Reset to start
  animatedTranslateX.setValue(isGoingBackward ? 40 : -40)
  animatedOpacity.setValue(0.85)
  
  // Animate to center
  Animated.parallel([
    Animated.timing(animatedTranslateX, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }),
    Animated.timing(animatedOpacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }),
  ]).start()
}, [displayedMonth])
```

### Navigation Code
```typescript
// Lines 150-200: Swipe detection & month change

// PanResponder for swipe
const panResponder = useRef(
  PanResponder.create({
    onMoveShouldSetResponderCapture: (_, gestureState) => {
      return Math.abs(gestureState.dx) > SWIPE_THRESHOLD
    },
    onPanResponderRelease: handleSwipe,
  })
).current

const handleSwipe = (event, gestureState) => {
  if (gestureState.dx > SWIPE_THRESHOLD) {
    // Swipe right → backward in time
    navigateMonth(-1)
  } else if (gestureState.dx < -SWIPE_THRESHOLD) {
    // Swipe left → forward in time
    navigateMonth(1)
  }
}
```

### Grid Display
```typescript
// Lines 220-280: 6×7 mini grid

<Animated.View
  style={{
    transform: [{ translateX: animatedTranslateX }],
    opacity: animatedOpacity,
  }}
>
  {dates.map((date) => (
    <CompletionCell
      key={date}
      date={date}
      completed={habitLogsMap.get(`${habit.id}|${date}`)?.completed}
      onPress={() => onDayPress(habit.id, date)}
    />
  ))}
</Animated.View>
```

---

## 🧲 COMPONENT: AnimatedTabBar

**File**: [src/components/AnimatedTabBar.tsx](src/components/AnimatedTabBar.tsx)  
**Size**: ~500 lines  
**Features**: Tab menu expansion animations

### Menu States
```typescript
menuState values:
├── 'collapsed'            → No menu shown
├── 'territory-expanded'   → Territory menu open
├── 'calories-expanded'    → Calories menu open
├── 'money-expanded'       → Money menu open
├── 'habits-expanded'      → Habits menu open
└── 'home-expanded'        → Home menu open
```

### Animation Values
```typescript
// Each menu type has:
└── Opacity values (5 items)
└── TranslateY values (5 items)

// Example: Territory expanded
territoryExpandedOpacityValues[0] → Item 1 opacity
territoryExpandedTranslateYValues[0] → Item 1 Y position
```

---

## 🌍 PROVIDER: AppProvider.tsx

**File**: [providers/AppProvider.tsx](providers/AppProvider.tsx)  
**Size**: ~1200 lines  
**Purpose**: Global state management

### State Variables
```typescript
habits                    → Habit[]
habitLogs                 → HabitLog[]
foodLogs                  → FoodLog[]
transactions              → Transaction[]
budgets                   → Budget[]
runSessions               → RunSession[]
sleepSessions             → SleepSession[]
weightProgress            → WeightProgressEntry[]
notes                     → Note[]
userProfile               → UserProfile
theme                     → 'light' | 'dark'
gridShape                 → 'rounded_square' | 'circle'
temperatureUnit           → 'C' | 'F'
distanceUnit              → 'km' | 'miles'
weightUnit                → 'kg' | 'lbs'
currencySymbol            → '₹' | '$' | '€' | '¥' | '£'
```

### Key Functions
```typescript
// Habits
getTodayCompletedHabitsCount()
getWeekHabitData()
addHabitLog, removeHabitLog

// Food
getTodayFoodLogs()
addFoodLog, removeFoodLog, updateFoodLog
calculateDailyCalorieTarget()
getCalorieStatus()

// Sleep
addSleepSession, updateSleepSession, removeSleepSession

// Money
addTransaction, removeTransaction
getMonthlyExpense(), getMonthlyIncome()

// Health
getHealthMetrics()
calculateBMI()
getWeightGoalTimeline()
getHealthRecommendations()
```

### Usage
```typescript
const {
  habits,
  theme,
  addFoodLog,
  getTodayFoodLogs,
  // ... other fields
} = useApp()
```

---

## 📅 UTILITY: dateUtils.ts

**File**: [utilities/dateUtils.ts](utilities/dateUtils.ts)  
**Size**: ~200 lines

### Key Functions
```typescript
getTodayDate()           → "2026-03-11"
getCurrentMonthYear()    → { month: 3, year: 2026 }
getCurrentDay()          → 11
getCurrentTimestamp()    → ISO timestamp
getMonthName(month)      → "March"
getDaysInMonth(m, y)     → 31
addDays(date, count)     → new date
createDateString(d, m, y)→ date string
formatDateToString()     → formatted display
getDateComponents()      → { year, month, day }
```

### Usage
```typescript
import {
  getTodayDate,
  getCurrentMonthYear,
  getMonthName,
} from '@/utilities/dateUtils'
```

---

## 📆 UTILITY: monthNavigationUtils.ts

**File**: [utilities/monthNavigationUtils.ts](utilities/monthNavigationUtils.ts)  
**Size**: ~150 lines

### Key Functions
```typescript
getCurrentMonth()         → "2026-03"
getMinAllowedMonth()      → "2025-03" (12 mo back)
addMonths(month, delta)   → new month
clampMonth(month, min, max)→ clamped month
compareMonths(a, b)       → -1|0|1
initializeMonthNavigation()→ state object
monthStringToDate()       → Date object
```

### Usage
```typescript
const navState = initializeMonthNavigation()
const clamped = clampMonth(month, navState.minMonth, navState.maxMonth)
```

---

## 🔗 TYPE DEFINITIONS

### Habit
```typescript
interface Habit {
  id: string
  title: string
  color: string
  icon?: string
  completed: boolean
  streak: number
}
```

### HabitLog
```typescript
interface HabitLog {
  id: string
  habitId: string
  date: string        // "2026-03-11"
  completed: boolean
}
```

### FoodLog
```typescript
interface FoodLog {
  id: string
  name: string
  calories: number
  protein: number
  carbs: number
  fat: number
  date: string        // "2026-03-11"
  quantity?: number
}
```

### Transaction
```typescript
interface Transaction {
  id: string
  amount: number
  type: 'income' | 'expense'
  category: string
  date: string        // "2026-03-11"
  notes?: string
}
```

### RunSession
```typescript
interface RunSession {
  id: string
  distance: number    // km
  steps: number
  calories: number
  duration: number    // seconds
  date: string        // "2026-03-11"
  gpsCoordinates?: { lat: number; lng: number }[]
}
```

### SleepSession
```typescript
interface SleepSession {
  id: string
  date: string        // "2026-03-11"
  bedTime: string     // HH:MM
  wakeTime: string    // HH:MM
  duration: number    // minutes
  quality: number     // 1-5
  notes?: string
}
```

### UserProfile
```typescript
interface UserProfile {
  name: string
  email: string
  weight: number      // kg
  height: number      // cm
  age: number
  gender: 'male' | 'female' | 'other'
  targetWeight: number
  fitnessGoal: 'lose' | 'gain' | 'maintain'
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive'
  selectedPlan: 'basic' | 'standard' | 'premium' | 'custom'
  joinDate: string
}
```

---

## 🗂️ File Lookup by Feature

### Adding a New Habit
1. [app/(tabs)/habits.tsx](app/(tabs)/habits.tsx) → Open app
2. [components/HabitGrid.tsx](components/HabitGrid.tsx) → Controller calls...
3. [providers/AppProvider.tsx](providers/AppProvider.tsx) → `addHabit()` function

### Logging Food
1. [app/(tabs)/calories.tsx](app/(tabs)/calories.tsx) → Open app
2. Tap "+" or search result
3. Fill form → `addFoodLog()` in AppProvider

### Tracking Sleep
1. [app/(tabs)/index.tsx](app/(tabs)/index.tsx) → Home screen
2. Tap Sleep stat or SleepTrackerCard
3. [components/SleepTrackerCard.tsx](components/SleepTrackerCard.tsx) → Modal opens
4. Fill form → `addSleepSession()` in AppProvider

### Recording Expense
1. [app/(tabs)/money.tsx](app/(tabs)/money.tsx) → Open app
2. Tap "+" button
3. Fill form → `addTransaction()` in AppProvider

### Planning Run
1. [app/(tabs)/territory.tsx](app/(tabs)/territory.tsx) → Open app
2. Tap "Start Run"
3. Tracking starts → GPS logs to `RunSession`
4. Stop → `addRunSession()` in AppProvider

---

## 📊 Statistics

### File Counts
- Screens: 6 primary tabs
- Components: 19 reusable components
- Providers: 2 main + 1 animation provider
- Utilities: 10 helper files
- Repositories: 8 data layer files
- Total lines: ~15,000+ (excluding node_modules & docs)

### Complexity
- State management: High (AppProvider ~1200 lines)
- Animation: Moderate (HabitCardTile ~400 lines)
- UI: High (CaloriesScreen ~1000 lines)

---

**Generated**: March 11, 2026  
**Status**: Complete File Index

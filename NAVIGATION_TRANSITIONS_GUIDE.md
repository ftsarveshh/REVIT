# 🧭 REVIT Navigation & Transitions Guide

**Date**: March 11, 2026  
**Purpose**: Detailed navigation flow and state transitions

---

## 📋 Navigation Patterns

### Pattern 1: Tab Navigation (Implicit)

#### Flow
```
User taps tab button
         ↓
expo-router changes route (implicit navigation)
         ↓
Old screen unmounts
         ↓
New screen mounts
         ↓
State preserved in AppProvider
```

#### Example: Home → Habits
```typescript
// In Home screen
<TouchableOpacity onPress={() => router.push('/(tabs)/habits')}>
  <Text>Habits</Text>
</TouchableOpacity>

// OR tap tab bar directly
// Tab bar handles: router.push('/(tabs)/habits')
```

#### Route Mapping
```
/ (or index)      → Home (index.tsx)
/habits           → Habits (habits.tsx)
/calories         → Calories (calories.tsx)
/money            → Money (money.tsx)
/territory        → Territory (territory.tsx)
/profile          → Profile (profile.tsx)
/settings         → Settings (settings.tsx)
```

### Pattern 2: Modal Navigation (Explicit)

#### Flow
```
User action (tap button, etc.)
         ↓
setModalVisible(true)
         ↓
React re-renders with Modal visible
         ↓
Modal slides up / fades in
         ↓
User interacts with modal form
         ↓
Submit → Update AppProvider state
         ↓
Modal closes (setModalVisible(false))
         ↓
Parent screen receives updated data
```

#### Example: Home → Sleep Modal
```typescript
// In Home screen
const [showSleepModal, setShowSleepModal] = useState(false)

// Trigger
<TouchableOpacity onPress={() => setShowSleepModal(true)}>
  <Text>Add Sleep</Text>
</TouchableOpacity>

// Modal component
<Modal
  visible={showSleepModal}
  animationType="slide"
  onRequestClose={() => setShowSleepModal(false)}
>
  <SleepForm
    onSubmit={(session) => {
      addSleepSession(session)  // Update AppProvider
      setShowSleepModal(false)   // Close modal
    }}
  />
</Modal>
```

### Pattern 3: Hierarchical Modals (Nested)

#### Flow
```
Screen
├── Modal1 (detail view)
│   └── Modal2 (edit form)
│       └── Modal3 (color picker)
```

#### Example: Habits → Detail Modal → Edit Modal
```typescript
// In HabitGrid
const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null)
const [showDetailModal, setShowDetailModal] = useState(false)

// Click habit → opens detail
<HabitCardTile
  habit={habit}
  onPress={(habit) => {
    setSelectedHabit(habit)
    setShowDetailModal(true)
  }}
/>

// Detail modal contains edit button
<HabitDetailModal
  visible={showDetailModal}
  habit={selectedHabit}
  onEdit={(habit) => {
    // Open edit modal
    setSelectedHabit(habit)
    setShowEditModal(true)
  }}
/>

// Edit modal submits
<EditHabitModal
  visible={showEditModal}
  habit={selectedHabit}
  onSubmit={(updatedHabit) => {
    updateHabit(updatedHabit)
    setShowEditModal(false)
    // Detail modal still visible behind
  }}
/>
```

---

## 🎯 Complete Navigation Flows

### Flow 1: View Habit Details

```
HABITS SCREEN (parent)
       ↓ tap card
HABIT DETAIL MODAL (child)
       ├─ View 52-week data
       ├─ Edit → EDIT HABIT MODAL (nested child)
       │          ├─ Change name/color/icon
       │          └─ Submit → Close edit modal
       │                 ↓ (back to detail modal)
       └─ Close → Back to HABITS SCREEN
                       ↓
                  Card updated (if edited)
```

#### Code Flow
```typescript
// HabitGrid.tsx
const [showDetailModal, setShowDetailModal] = useState(false)
const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null)

// Trigger detail modal
<HabitCardTile
  habit={habit}
  onPress={(habit) => {
    setSelectedHabit(habit)       // Set data
    setShowDetailModal(true)      // Show modal
  }}
  onEdit={(habit) => {
    // Edit triggered from detail modal
    // Can open edit modal here
  }}
/>

// Detail modal
<HabitDetailModal
  visible={showDetailModal}
  habit={selectedHabit}
  onClose={() => setShowDetailModal(false)}
  onEdit={(habit) => {
    // Handle edit
    setShowDetailModal(false)
    // Open edit modal if multi-step
  }}
/>
```

### Flow 2: Add/Edit Food

```
CALORIES SCREEN (parent)
       ├─ Tap "+" → ADD FOOD MODAL
       │            ├─ Enter food details
       │            └─ Submit → Logs food, closes modal
       │
       ├─ Tap calendar day → DAY FOOD MODAL
       │                     ├─ View foods for day
       │                     ├─ Tap food → Edit
       │                     │ └─ Updates food, closes
       │                     └─ Close → Back to CALENDAR
       │
       └─ Search results
           ├─ Tap result → ADD FOOD MODAL (pre-filled)
           │               └─ Confirm → Logs, closes
           └─ Tap "Custom" → ADD FOOD MODAL (empty form)
```

#### Code Flow
```typescript
// CaloriesScreen.tsx
const [showAddModal, setShowAddModal] = useState(false)
const [showDayModal, setShowDayModal] = useState(false)
const [selectedDay, setSelectedDay] = useState<number | null>(null)
const [editingFoodId, setEditingFoodId] = useState<string | null>(null)

// Add food
<TouchableOpacity onPress={() => setShowAddModal(true)}>
  <Plus />
</TouchableOpacity>

// View day
<TouchableOpacity
  onPress={() => {
    setSelectedDay(day)
    setShowDayModal(true)
  }}
>
  <Text>{day}</Text>
</TouchableOpacity>

// Modals
<Modal visible={showAddModal}>
  <FoodForm
    initialFood={editingFoodId ? getFoodById(editingFoodId) : null}
    onSubmit={(food) => {
      if (editingFoodId) {
        updateFoodLog(editingFoodId, food)
      } else {
        addFoodLog(food)
      }
      setShowAddModal(false)
    }}
  />
</Modal>

<Modal visible={showDayModal}>
  {getDayFoodLogs(selectedDay).map(food => (
    <TouchableOpacity
      onPress={() => {
        setEditingFoodId(food.id)
        setShowDayModal(false)
        setShowAddModal(true)
      }}
    >
      <Text>{food.name}</Text>
    </TouchableOpacity>
  ))}
</Modal>
```

### Flow 3: Manage Sleep Sessions

```
HOME SCREEN (parent)
       ├─ Tap Sleep stat → SLEEP MODAL
       │ │
       │ ├─ Tap "Add" → Time pickers + Quality
       │ │ └─ Submit → Adds to AppProvider, refreshes list
       │ │
       │ ├─ Tap existing session → Edit mode
       │ │ ├─ Change time/quality
       │ │ └─ Submit → Updates session
       │ │
       │ ├─ Long press → Delete option
       │ │ └─ Confirm → Removes session
       │ │
       │ └─ Close (X button) → Back to HOME
       │
       └─ Dismiss modal → Continues home screen
```

#### Code Flow
```typescript
// index.tsx (Home)
const [showSleepModal, setShowSleepModal] = useState(false)

<SleepTrackerCard
  sleepSessions={sleepSessions}
  showModal={showSleepModal}
  onModalVisibilityChange={setShowSleepModal}
  onAddSleep={(session) => {
    addSleepSession(session)
    // Modal handles close internally
  }}
  onEditSleep={(id, session) => {
    updateSleepSession(id, session)
  }}
  onDeleteSleep={(id) => {
    removeSleepSession(id)
  }}
/>
```

### Flow 4: Navigate Between Months (Habit Option 2)

```
HABIT CARD (parent)
       ├─ Swipe RIGHT → Month navigates backward
       │ │
       │ └─ Animation effect:
       │    - Grid slides from RIGHT
       │    - Opacity fades in
       │    - 200ms transition
       │
       └─ Swipe LEFT → Month navigates forward
           │
           └─ Animation effect:
              - Grid slides from LEFT
              - Opacity fades in
              - 200ms transition

Month boundaries enforced: 12-month lookback
         ↓
Animation stops at min/max month
         ↓
Can't swipe beyond boundary
```

#### Code Flow
```typescript
// HabitCardTile.tsx
const [authoritativeMonth, setAuthoritativeMonth] = useState<string>()
const displayedMonth = clampMonth(authoritativeMonth, minMonth, maxMonth)

// Animation effect
useEffect(() => {
  if (displayedMonth !== prevMonthRef.current) {
    const isBackward = displayedMonth < prevMonthRef.current
    
    // Animate slide + fade
    Animated.parallel([...]).start()
    prevMonthRef.current = displayedMonth
  }
}, [displayedMonth])

// Swipe handler
const handleSwipe = (dx) => {
  if (dx > 20) {
    // Right swipe → backward
    setAuthoritativeMonth(
      addMonths(authoritativeMonth, -1)
    )
  } else if (dx < -20) {
    // Left swipe → forward
    setAuthoritativeMonth(
      addMonths(authoritativeMonth, 1)
    )
  }
}
```

---

## 📊 State Lifecycle

### Screen State Lifecycle

```
MOUNT
  ↓
Initialize state (useState)
  ↓
Load data from AppProvider
  ↓
DISPLAY
  ├─ User interaction
  ├─ Update local state
  └─ Modal appears/closes
  ↓
UNMOUNT
  ↓
State lost (unless in AppProvider)
  ↓
IF USER RETURNS
  └─ State re-initialized from AppProvider
```

#### Example: Calories Screen
```typescript
export default function CaloriesScreen() {
  // MOUNT: Initialize
  const [searchQuery, setSearchQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  
  // DISPLAY: Get data
  const todayFoods = getTodayFoodLogs()
  
  // User interaction
  <TextInput
    value={searchQuery}
    onChangeText={setSearchQuery}  // Update local state
  />
  
  // Modal control
  <TouchableOpacity
    onPress={() => setShowAddModal(true)}  // Show modal
  />
  
  // UNMOUNT: When navigate away
  // searchQuery is lost
  // showAddModal is lost
  // But foodLogs stay in AppProvider
}

// RETURN: If user comes back
// searchQuery = '' (reset)
// showAddModal = false (reset)
// foodLogs = preserved from AppProvider
```

### Modal State Lifecycle

```
CLOSED
  ↓
  setShowModal(true)
  ↓
OPENING (animationType: 'slide'/'fade')
  ├─ Duration: 300-400ms
  └─ Display content
  ↓
OPEN
  ├─ User fills form
  ├─ Optional: Nested modal opens
  └─ User submits or cancels
  ↓
CLOSING
  ├─ setShowModal(false)
  ├─ Animation reverses
  └─ Duration: 200-300ms
  ↓
CLOSED
  └─ State cleared (if local to modal)
```

#### Example: Add Food Modal
```typescript
// CLOSED state
<Modal visible={false} />

// User action
<TouchableOpacity onPress={() => setState(true)} />

// OPENING
<Modal
  visible={true}
  animationType="slide"  // Animates up over 300ms
/>

// OPEN
<TextInput
  value={foodName}
  onChangeText={setFoodName}  // User fills form
/>

// User submits
<Button
  onPress={() => {
    addFoodLog(foodName)  // Update AppProvider
    setShowModal(false)   // CLOSING
  }}
/>

// CLOSED
// foodName local state is discarded
// But food was added to AppProvider
```

---

## 🔄 Back Button Behavior

### iOS (Swipe Back)
```
Any screen with expo-router
       ↓
Swipe right edge
       ↓
Route pops if possible
       ↓
If on root tab → Can't swipe back
       ↓
Gesture ignored
```

### Android (Back Gesture)
```
Modal open
       ↓
Back press
       ↓
onRequestClose() triggered
       ↓
setShowModal(false)
       ↓
Modal closes

Tab screen
       ↓
Back press
       ↓
Navigate to previous tab/app quits
```

#### Handling Back in Modals
```typescript
<Modal
  visible={showModal}
  onRequestClose={() => {
    setShowModal(false)  // Handle back button
  }}
>
  /* content */
</Modal>
```

---

## 🎬 Tab Bar Expansion Animation Transitions

### State Machine
```
COLLAPSED
  ↓ Tap Territory tab
└─→ TERRITORY_EXPANDED
    ├─ Item 1 fades in (delay 0ms)
    ├─ Item 2 fades in (delay 50ms)
    ├─ Item 3 fades in (delay 100ms)
    ├─ Item 4 fades in (delay 150ms)
    └─ Item 5 fades in (delay 200ms)
  
  ↓ Tap another menu item
  └─→ NEW_MENU_EXPANDED
      (previous items fade out, new items fade in)
  
  ↓ Tap Territory again
  └─→ COLLAPSED
      Items fade out in reverse stagger
```

#### Code State Management
```typescript
// TerritoryAnimationProvider.tsx
const [menuState, setMenuState] = useState<MenuState>('collapsed')

const toggleTerritoryExpansion = () => {
  setMenuState(current =>
    current === 'territory-expanded'
      ? 'collapsed'
      : 'territory-expanded'
  )
}

// In AnimatedTabBar.tsx
const { menuState, toggleTerritoryExpansion } = useTerritoryAnimation()

<TouchableOpacity
  onPress={toggleTerritoryExpansion}
>
  {/* Territory button */}
</TouchableOpacity>

// Render menu items based on state
{menuState === 'territory-expanded' && (
  <Animated.View>
    {/* Animated items */}
  </Animated.View>
)}
```

---

## 📈 Data Flow: User Action → Update

### Example: Add Habit

```
USER ACTION (tap + button)
       ↓
HabitsScreen: habitGridRef.current.openAddModal()
       ↓
HabitGrid: setShowAddModal(true)
       ↓
Modal opens: <AddHabitModal visible={true} />
       ↓
USER FILLS FORM
       ↓
USER TAPS "ADD"
       ↓
OnSubmit callback triggered:
  
  onSubmit={(habitName, color, icon) => {
    const newHabit = {
      id: generateId(),
      title: habitName,
      color: color,
      icon: icon,
      completed: false,
      streak: 0,
    }
    
    addHabit(newHabit)  // ← AppProvider function
    setShowAddModal(false)
  }}
       ↓
AppProvider.addHabit():
  
  const addHabit = (habit: Habit) => {
    setHabits([...habits, habit])  // Update state
    // Trigger save to AsyncStorage (auto)
  }
       ↓
useApp() hook re-triggers in:
  - HabitsScreen (re-renders)
  - HabitGrid (re-renders)
  - All children (re-render with new habits)
       ↓
UI UPDATES
  - New habit appears in grid
           ↓
Modal closes: setShowAddModal(false)
       ↓
COMPLETE
```

### State Graph
```
┌──────────────────────┐
│ User fills "Morning" │
│ Color: Blue          │
│ Icon: Sun            │
└──────────────────────┘
         ↓
┌──────────────────────┐
│ taps "ADD"           │
└──────────────────────┘
         ↓
┌──────────────────────┐
│ Modal onSubmit(...)  │
└──────────────────────┘
         ↓
┌──────────────────────┐
│ addHabit({...})      │ → AppProvider
│ setShowAddModal(false)│
└──────────────────────┘
         ↓
┌──────────────────────┐
│ AppProvider:         │
│ setHabits([...])     │ → Update state
│ listeners notified   │
└──────────────────────┘
         ↓
┌──────────────────────┐
│ HabitGrid re-renders │
│ habits updated       │
│ New habit visible    │
└──────────────────────┘
         ↓
┌──────────────────────┐
│ Modal closes         │
│ Modal unmounts       │
│ State discarded      │
└──────────────────────┘
         ↓
┌──────────────────────┐
│ COMPLETE             │
│ "Morning" habit on   │
│ screen with blue     │
│ color and sun icon   │
└──────────────────────┘
```

---

## 🛡️ State Preservation Across Navigation

### What Persists
✅ AppProvider state (habits, foods, transactions, etc.)
✅ User profile settings
✅ Theme selection
✅ AsyncStorage (auto-persisted)

### What's Lost
❌ Modal visibility states (local)
❌ Text input values (unless submitted)
❌ Scroll positions (resets)
❌ Temporary form data

### Recovery Pattern
```typescript
// When user returns to screen
useEffect(() => {
  // Reset local state
  setSearchQuery('')
  setShowAddModal(false)
  
  // But retrieve from AppProvider
  const savedFoods = getTodayFoodLogs()  // From AppProvider
  
  return () => {
    // Cleanup if needed
  }
}, [])
```

---

## 🎓 Navigation Summary

### Navigation Types
1. **Tab Navigation** (implicit via expo-router)
   - Route changes, screen unmounts/mounts
   - State preserved in AppProvider
   - Platform-appropriate transitions

2. **Modal Navigation** (explicit via state)
   - State-driven visibility
   - Slide/fade animations
   - Local state in modal

3. **Hierarchical Modals** (nested states)
   - Modal within modal
   - Each controls its own visibility
   - Can chain multiple levels

4. **Gesture Navigation** (swipes/animations)
   - Animated state changes
   - Visual feedback
   - Directional intent

### Key Patterns
- ✅ Use `AppProvider` for shared data
- ✅ Use local `useState` for modal visibility
- ✅ Use `useRef` for animation values
- ✅ Handle back button in modals
- ✅ Reset local state on screen unmount
- ✅ Preserve important data via AppProvider

---

**Generated**: March 11, 2026  
**Status**: Complete Navigation Guide

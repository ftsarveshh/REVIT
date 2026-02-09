# 🎬 Visual Flow Diagram - Habit Modal Trigger System

## Complete System Overview

```
╔════════════════════════════════════════════════════════════════════════════╗
║                         HABITS SCREEN (app/(tabs)/habits)                  ║
║                                                                            ║
║  ┌──────────────────────────────────────────────────────────────────────┐ ║
║  │                        HabitGrid Component                           │ ║
║  │                     (Parent State Manager)                           │ ║
║  │                                                                      │ ║
║  │  State Variables:                                                    │ ║
║  │  ├─ viewMode: 'list' | 'card'          ← Toggle between views     │ ║
║  │  ├─ selectedHabitForModal: Habit | null ← MODAL TRIGGER            │ ║
║  │  ├─ habits: Habit[]                    ← Habit list                │ ║
║  │  ├─ habitLogs: HabitLog[]              ← Day completion history    │ ║
║  │  └─ habitLogsMap: Map<"id|date", Log>  ← Optimized lookup         │ ║
║  │                                                                      │ ║
║  │  Handlers:                                                           │ ║
║  │  ├─ setSelectedHabitForModal(habit) → Opens modal with habit data │ ║
║  │  └─ () => setSelectedHabitForModal(null) → Closes modal           │ ║
║  └──────────────────────────────────────────────────────────────────────┘ ║
║                                 │                                         ║
║        ┌────────────────────────┼────────────────────────┐               ║
║        │                        │                        │               ║
║        ▼                        ▼                        ▼               ║
║  ┌──────────────┐        ┌──────────────┐        ┌──────────────────┐  ║
║  │   FlatList   │        │   FlatList   │        │HabitDetailModal  │  ║
║  │(viewMode=    │        │(viewMode=    │        │                  │  ║
║  │ 'list')      │        │ 'card')      │        │ visible={!!      │  ║
║  │              │        │              │        │   selected       │  ║
║  │ renderItem:  │        │ renderItem:  │        │   HabitForModal} │  ║
║  │ habit => (   │        │ habit => (   │        │                  │  ║
║  └──────┬───────┘        └──────┬───────┘        └──────────────────┘  ║
║         │                       │                                       ║
║         ▼                       ▼                                       ║
║  ┌─────────────────────┐  ┌──────────────────┐                        ║
║  │ HabitCardList       │  │HabitCardTile     │                        ║
║  │ (OPTION 1)          │  │(OPTION 2)        │                        ║
║  │                     │  │                  │                        ║
║  │ Props:              │  │ Props:           │                        ║
║  │ ├─ habit            │  │ ├─ habit         │                        ║
║  │ ├─ habitLogsMap     │  │ ├─ habitLogsMap  │                        ║
║  │ ├─ theme            │  │ ├─ theme         │                        ║
║  │ ├─ onDayPress       │  │ ├─ onDayPress    │                        ║
║  │ └─ onPress ────────┐│  │ └─ onPress ────┐ │                        ║
║  │                   ││  │                │ │                        ║
║  │ JSX:              ││  │ JSX:           │ │                        ║
║  │ <TouchableOpacity  ││  │ <TouchableOpacity│ │                        ║
║  │  onPress={()=>    ││  │  onPress={()=>  │ │                        ║
║  │   onPress(habit)}  ││  │   onPress(h)}   │ │                        ║
║  │ >                 ││  │ >               │ │                        ║
║  │  ...content...    ││  │  ...content...  │ │                        ║
║  │ </TouchableOpacity>││  │ </TouchableOp>  │ │                        ║
║  └─────────────────────┘  └──────────────────┘                        ║
║         │                       │                                      ║
║         └───────────┬───────────┘                                      ║
║                     │                                                  ║
║                     ▼ (both routes same)                              ║
║          onPress={setSelectedHabitForModal}                           ║
║                     │                                                  ║
║                     ▼                                                  ║
║    ┌────────────────────────────────┐                                ║
║    │ Call Handler in HabitGrid:      │                               ║
║    │                                │                               ║
║    │ setSelectedHabitForModal(habit) │                               ║
║    │                                │                               ║
║    │ This sets state in HabitGrid    │                               ║
║    │ triggering re-render            │                               ║
║    └────────────────────────────────┘                                ║
║                     │                                                  ║
║                     ▼                                                  ║
║  ┌────────────────────────────────────────────────────────────────┐  ║
║  │              Modal Visibility Updates                          │  ║
║  │                                                                │  ║
║  │  <HabitDetailModal                                             │  ║
║  │    visible={!!selectedHabitForModal}  ← NOW TRUE               │  ║
║  │    habit={selectedHabitForModal}      ← HABIT DATA             │  ║
║  │    habitLogsMap={habitLogsMap}        ← LOG HISTORY            │  ║
║  │    theme={currentTheme}               ← COLORS & STYLES        │  ║
║  │    onClose={() => setSelected...      ← CLOSE HANDLER          │  ║
║  │      HabitForModal(null)}                                      │  ║
║  │    onDayPress={handleToggleDay}       ← DAY TOGGLE HANDLER     │  ║
║  │  />                                                             │  ║
║  │                                                                │  ║
║  │  ✨ MODAL RENDERS WITH ANIMATION:                             │  ║
║  │  ├─ Slide up from bottom                                      │  ║
║  │  ├─ Frosted blur background                                   │  ║
║  │  ├─ All sections visible (no scroll)                          │  ║
║  │  └─ Interactive elements ready                                │  ║
║  └────────────────────────────────────────────────────────────────┘  ║
║                                                                        ║
║                        MODAL IS NOW OPEN                              ║
║                                                                        ║
╚════════════════════════════════════════════════════════════════════════════╝
```

---

## Interaction State Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER INTERACTION FLOW                        │
└─────────────────────────────────────────────────────────────────────┘

INITIAL STATE:
  selectedHabitForModal = null
  Modal visible = false
  Screen shows list or card view

                              │
                              │ User taps habit card
                              ▼
  ┌──────────────────────────────────────────┐
  │ HabitCard*.tsx fires:                   │
  │ onPress={() => onPress(habit)}          │
  │                                          │
  │ Calls: setSelectedHabitForModal(habit)  │
  └──────────────────────────────────────────┘
                              │
                              ▼
  NEW STATE:
    selectedHabitForModal = { id, title, color, icon, ... }
    Modal visible = true
    
  ┌────────────────────────────────────────────────────────────┐
  │              MODAL VISIBLE (ANIMATED IN)                  │
  │                                                            │
  │  Modal Props:                                              │
  │  ├─ visible: true ✓                                       │
  │  ├─ habit: { habitData } ✓                               │
  │  ├─ habitLogsMap: Map ✓                                  │
  │  ├─ onClose: handler ✓                                   │
  │  └─ onDayPress: handler ✓                                │
  │                                                            │
  │  Content:                                                  │
  │  ├─ Header (icon + title + close button)                 │
  │  ├─ Heatmap Grid (26×7 compact view)                     │
  │  ├─ Controls (frequency + streak + edit + settings)      │
  │  ├─ Calendar (interactive month grid)                    │
  │  └─ Footer (month picker + arrows)                       │
  └────────────────────────────────────────────────────────────┘
                    │                    │
                    │                    │
        User taps close    OR    User taps background
         (X button)                     (outside modal)
                    │                    │
                    └────────┬───────────┘
                             │
                             ▼
  ┌──────────────────────────────────────────┐
  │ Modal's onClose handler fires:           │
  │                                          │
  │ onClose={() =>                           │
  │   setSelectedHabitForModal(null)          │
  │ }                                        │
  └──────────────────────────────────────────┘
                             │
                             ▼
  RETURN TO INITIAL STATE:
    selectedHabitForModal = null
    Modal visible = false
    
  ┌────────────────────────────────────────────────────────────┐
  │              MODAL HIDDEN (ANIMATED OUT)                  │
  │                                                            │
  │  Back to card/list view with updated data                │
  └────────────────────────────────────────────────────────────┘
```

---

## Component Dependency Tree

```
Habits Screen (Root)
│
├── HabitGrid (State Manager)
│   │
│   ├── Floating Menu Bar
│   │
│   ├── Option 1: LIST VIEW
│   │   └── FlatList
│   │       └── HabitCardList (forEach habit)
│   │           ├── Header Row
│   │           │   ├── Icon Box
│   │           │   ├── Title + Streak
│   │           │   └── Tick Button
│   │           └── Grid Scroll
│   │               └── Full-Year 7×52 Grid
│   │                   └── CompletionCell (forEach day)
│   │
│   ├── Option 2: CARD VIEW
│   │   └── FlatList (3 columns)
│   │       └── HabitCardTile (forEach habit)
│   │           ├── Header Row
│   │           │   ├── Icon Box (tick)
│   │           │   └── Title + Month
│   │           └── Grid Scroll
│   │               └── Month 5×7 Grid
│   │                   └── CompletionCell (forEach day)
│   │
│   └── HabitDetailModal (Overlay)
│       ├── Modal (from React Native)
│       │   ├── Backdrop (pressable to close)
│       │   └── Modal Container
│       │       ├── BlurView (frosted background)
│       │       └── SafeAreaView
│       │           ├── Header Section (76px)
│       │           │   ├── Icon + Title + Subtitle
│       │           │   └── Close Button (X)
│       │           ├── Content Area (flex: 1)
│       │           │   ├── Heatmap Section
│       │           │   │   └── CompressedHeatmapGrid (26×7)
│       │           │   ├── Controls Row (52px)
│       │           │   │   ├── Left: Frequency + Streak pills
│       │           │   │   └── Right: Edit + Settings buttons
│       │           │   ├── Divider
│       │           │   └── Calendar Section (flex: 1)
│       │           │       └── CompactCalendarGrid (weeks)
│       │           │           └── Date Cells
│       │           └── Footer Nav (56px)
│       │               ├── Month/Year Picker
│       │               └── Navigation Arrows
```

---

## State Update Timing

```
Timeline:
─────────────────────────────────────────────────────────────────────

T0: Initial Render
    selectedHabitForModal = null
    Modal not rendered

                        │
                        │ User taps habit card (screen coordinates)
                        │
T1: Touch Detection
    HabitCard*.tsx detects onPress
    
                        │
                        │ activeOpacity animation starts
                        │
T2: Handler Execution
    onPress={() => onPress(habit)} executes
    setSelectedHabitForModal(habit) called with selected habit object
    
                        │
                        │ React batches state update
                        │
T3: State Update
    selectedHabitForModal = {id: "123", title: "Running", ...}
    Re-render scheduled
    
                        │
                        │ React reconciliation phase
                        │
T4: Component Re-render
    HabitGrid re-renders
    HabitDetailModal receives:
      - visible={true}
      - habit={selectedHabitForModal}
      - other props update if needed
    
                        │
                        │ Modal's visible prop = true
                        │ animationType="slide" starts
                        │
T5: Animation Phase
    Modal animates up with slide + blur
    User sees frosted overlay background
    Modal content becomes interactive
    
                        │
                        │ ~300-400ms animation duration
                        │
T6: Modal Interactive
    User can:
    ✓ Tap calendar dates
    ✓ Tap heatmap cells
    ✓ Swipe to navigate months
    ✓ Tap close button
    ✓ Tap background to dismiss
    
                        │
                        │ User dismisses (any method)
                        │
T7: Close Trigger
    onClose handler fires
    setSelectedHabitForModal(null) called
    
                        │
                        │ React batches state update
                        │
T8: State Reset
    selectedHabitForModal = null
    Re-render scheduled
    
                        │
                        │ React reconciliation
                        │
T9: Modal Hidden
    HabitDetailModal receives:
      - visible={false}
    animationType="slide" reverses
    Modal slides down and fades
    
                        │
                        │ ~300-400ms animation duration
                        │
T10: Back to List/Card View
     Modal unmounted from screen
     selectedHabitForModal = null
     Screen ready for next interaction
```

---

## Data Flow During Modal Interaction

```
Modal Open State:
─────────────────────────────────────────────────────────────────────

┌─────────────────────────────────────────────────────────────────┐
│                    HabitGrid (Parent)                           │
│                                                                 │
│  selectedHabitForModal = {                                     │
│    id: "habit_456",                                            │
│    title: "Morning Meditation",                                │
│    color: "#8B5CF6",                                           │
│    icon: "meditation",                                         │
│    streak: 12,                                                 │
│    ...                                                         │
│  }                                                             │
│                                                                 │
│  habitLogsMap = Map {                                          │
│    "habit_456|2025-08-01" => { completed: true, ... },       │
│    "habit_456|2025-08-02" => { completed: false, ... },      │
│    "habit_456|2025-08-03" => { completed: true, ... },       │
│    ...                                                         │
│  }                                                             │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ Props down
                              │
                ┌─────────────┴─────────────┐
                │                           │
                ▼                           ▼
      HabitCardList (if            HabitDetailModal
      showing list view)               (visible=true)
          (idle)                          (active)
                                          │
                                          ├─ habit = selectedHabitForModal
                                          ├─ habitLogsMap = habitLogsMap
                                          ├─ onDayPress = handleToggleDay
                                          └─ onClose = close handler
                                          
                        User taps calendar date
                                          │
                                          ▼
                        onDayPress(habitId, "2025-08-15")
                                          │
                                          ▼
                        handleToggleDay in HabitGrid
                                          │
                        ┌─────────────────┴─────────────────┐
                        │                                   │
                        ▼                                   ▼
              Find existing log          Update log state
              for habitId + date         toggleCompletion
                                          │
                                          ▼
                        updateHabitLog(habitId, date, newValue)
                                          │
                                          ▼
                        HabitGrid state updates:
                        habitLogs = [...updated array]
                                          │
                                          ▼
                        React re-renders HabitGrid
                        habitLogsMap is recalculated
                        
                        New data flows to:
                        ├─ HabitDetailModal (shows updated calendar)
                        ├─ HabitCardList (shows updated grid if visible)
                        └─ HabitCardTile (shows updated grid if visible)
```

---

## Summary

✅ **Both Options Work:**
- **Option 1 (List View):** Tapping HabitCardList opens modal
- **Option 2 (Card View):** Tapping HabitCardTile opens modal

✅ **Same Modal Experience:**
- Identical visual design (non-scrollable, frosted blur)
- Identical functionality (calendar, heatmap, controls)
- Identical data binding (habit logs, state updates)

✅ **Seamless Integration:**
- State flows down from HabitGrid
- Events bubble up via onPress callbacks
- Modal stays in sync with card views
- All interactions update shared state


# 💻 Habit Section Menu - Developer Guide

## 🔧 Implementation Summary

### Core Changes Made

#### 1. **AppProvider.tsx** - Backend Functions
Added two new async functions for habit management:

```typescript
// Remove habit and all associated logs
const removeHabit = async (habitId: string) => {
  const updatedHabits = habits.filter(h => h.id !== habitId);
  await saveHabits(updatedHabits);
  const updatedLogs = habitLogs.filter(log => log.habitId !== habitId);
  await saveHabitLogs(updatedLogs);
};

// Update habit properties
const updateHabit = async (habitId: string, updates: Partial<Habit>) => {
  const updatedHabits = habits.map(h => 
    h.id === habitId ? { ...h, ...updates } : h
  );
  await saveHabits(updatedHabits);
};
```

#### 2. **HabitCardList.tsx** - List View Card UI
- Added Modal and Alert imports
- Added onEdit and onDelete callback props
- Added showMenu state
- Added handleMenuEdit and handleMenuDelete callbacks
- Added pen icon button next to tick button
- Added menu modal with two options
- Added menu and modal styling

#### 3. **HabitCardTile.tsx** - Card View Card UI
- Same implementation as HabitCardList but optimized for compact view
- Smaller button sizing (24×24 vs 32×32)
- Adjusted spacing for grid layout
- Same modal and functionality

#### 4. **HabitGrid.tsx** - Parent Component
- Updated useApp hook to get removeHabit and updateHabit
- Added showEditModal and editingHabit state
- Added handleEditHabit callback - populates edit form
- Added handleSaveEditHabit callback - saves changes
- Added handleDeleteHabit callback - calls removeHabit
- Passes callbacks to HabitCardList and HabitCardTile
- Added complete Edit Habit Modal section

---

## 📁 File-by-File Changes

### providers/AppProvider.tsx
```typescript
// Lines: 412-440
// Added two new functions:
// 1. removeHabit() - Delete habit and logs
// 2. updateHabit() - Update habit properties

// Exported in context (line ~982)
removeHabit,
updateHabit,
```

### components/HabitCardList.tsx
```typescript
// Line 6: Added Modal and Alert to imports
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, PanResponder, Animated, Modal, Alert } from 'react-native';

// Line 8-16: Updated interface with new callbacks
interface HabitCardListProps {
  ...
  onEdit?: (habit: Habit) => void;
  onDelete?: (habitId: string) => void;
}

// Line 27-49: Added state and handlers
const [showMenu, setShowMenu] = useState(false);
const handleMenuEdit = useCallback(() => { ... }, [habit, onEdit]);
const handleMenuDelete = useCallback(() => { ... }, [habit, onDelete]);

// Line 130-137: Added menu button to header
<TouchableOpacity
  style={[styles.menuButton, ...]}
  onPress={() => setShowMenu(true)}
  activeOpacity={0.7}
>
  <MaterialIcons name="edit" size={16} color={theme.secondaryText} />
</TouchableOpacity>

// Line 140-163: Added menu modal
<Modal visible={showMenu} transparent animationType="fade" ...>
  <TouchableOpacity style={styles.modalOverlay} ...>
    <View style={[styles.menuModal, ...]}>
      {/* Edit and Delete options */}
    </View>
  </TouchableOpacity>
</Modal>

// Line 225-258: Added styles for menu
menuButton: { width: 32, height: 32, borderRadius: 8, ... }
modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', ... }
menuModal: { borderRadius: 12, borderWidth: 1, ... }
menuItem: { flexDirection: 'row', alignItems: 'center', ... }
menuItemText: { fontSize: 14, fontWeight: '500', ... }
```

### components/HabitCardTile.tsx
```typescript
// Line 2: Added Modal and Alert imports
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, PanResponder, Animated, Modal, Alert } from 'react-native';

// Line 18-28: Updated interface with callbacks
interface HabitCardTileProps {
  ...
  onEdit?: (habit: Habit) => void;
  onDelete?: (habitId: string) => void;
}

// Line 40: Added showMenu state
const [showMenu, setShowMenu] = useState(false);

// Line 114-139: Added handlers
const handleMenuEdit = useCallback(() => { ... }, [habit, onEdit]);
const handleMenuDelete = useCallback(() => { ... }, [habit, onDelete]);

// Line 254-264: Added menu button to header
<TouchableOpacity
  style={[styles.menuButton, ...]}
  onPress={() => setShowMenu(true)}
  activeOpacity={0.7}
>
  <MaterialIcons name="edit" size={14} color={theme.secondaryText} />
</TouchableOpacity>

// Line 281-304: Added menu modal
<Modal visible={showMenu} transparent animationType="fade" ...>
  {/* Similar to HabitCardList modal */}
</Modal>

// Line 342-378: Added styles
menuButton: { width: 24, height: 24, ... }
modalOverlay: { flex: 1, ... }
menuModal: { borderRadius: 10, ... }
menuItem: { flexDirection: 'row', ... }
menuItemText: { fontSize: 13, ... }
```

### components/HabitGrid.tsx
```typescript
// Line 44: Updated useApp hook
const { habitLogs, addHabit, removeHabit, updateHabit, updateHabitLog, theme, gridShape } = useApp();

// Lines 50-51: Added edit modal state
const [showEditModal, setShowEditModal] = useState(false);
const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

// Lines 102-131: Added three new handlers
const handleEditHabit = useCallback((habit: Habit) => { ... }, []);
const handleSaveEditHabit = useCallback(() => { ... }, [editingHabit, newHabitTitle, selectedColor, selectedIcon, updateHabit]);
const handleDeleteHabit = useCallback((habitId: string) => { ... }, [removeHabit]);

// Lines 167-169: Updated HabitCardList render
<HabitCardList
  ...
  onEdit={handleEditHabit}
  onDelete={handleDeleteHabit}
/>

// Lines 182-184: Updated HabitCardTile render
<HabitCardTile
  ...
  onEdit={handleEditHabit}
  onDelete={handleDeleteHabit}
/>

// Lines 365-471: Added complete Edit Modal
<Modal visible={showEditModal} ...>
  {/* Color selection, icon selection, form inputs, etc. */}
</Modal>
```

---

## 🔄 Data Flow

### Edit Flow
```
User taps pen icon
    ↓
Menu modal appears
    ↓
User taps "Edit Habit"
    ↓
handleMenuEdit() called
    ↓
setShowMenu(false)
    ↓
handleEditHabit(habit) called
    ↓
Form fields populated with current values
    ↓
showEditModal = true
    ↓
Edit modal appears
    ↓
User modifies fields and taps "Save Changes"
    ↓
handleSaveEditHabit() called
    ↓
updateHabit() called in AppProvider
    ↓
AsyncStorage updated
    ↓
Component re-renders with new values
```

### Delete Flow
```
User taps pen icon
    ↓
Menu modal appears
    ↓
User taps "Delete Habit"
    ↓
handleMenuDelete() called
    ↓
setShowMenu(false)
    ↓
Alert.alert() shows confirmation
    ↓
User confirms deletion
    ↓
handleDeleteHabit(id) called
    ↓
removeHabit() called in AppProvider
    ↓
Habit and logs removed from state
    ↓
AsyncStorage updated
    ↓
Component re-renders (habit gone from list)
```

---

## 🎯 Props Passed Down

### HabitCardList Props
```typescript
interface HabitCardListProps {
  habit: Habit;
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  onDayPress: (habitId: string, date: string) => void;
  onPress: (habit: Habit) => void;
  onEdit?: (habit: Habit) => void;           // NEW
  onDelete?: (habitId: string) => void;      // NEW
  gridShape?: 'rounded_square' | 'circle';
}
```

### HabitCardTile Props
```typescript
interface HabitCardTileProps {
  habit: Habit;
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  onDayPress: (habitId: string, date: string) => void;
  onPress: (habit: Habit) => void;
  onEdit?: (habit: Habit) => void;           // NEW
  onDelete?: (habitId: string) => void;      // NEW
  gridShape?: 'rounded_square' | 'circle';
}
```

---

## 🧠 State Management

### HabitCardList/Tile State
```typescript
const [showMenu, setShowMenu] = useState(false);  // Show/hide menu
```

### HabitGrid State
```typescript
const [showEditModal, setShowEditModal] = useState(false);      // Show/hide edit modal
const [editingHabit, setEditingHabit] = useState<Habit | null>(null);  // Currently editing
const [newHabitTitle, setNewHabitTitle] = useState('');        // Shared with add modal
const [selectedColor, setSelectedColor] = useState(HABIT_COLORS[0]);   // Shared
const [selectedIcon, setSelectedIcon] = useState<string | null>(null); // Shared
```

---

## 🫀 Context Functions

### Exported from AppProvider
```typescript
removeHabit: async (habitId: string) => void
updateHabit: async (habitId: string, updates: Partial<Habit>) => void
```

### Used in HabitGrid
```typescript
const { removeHabit, updateHabit, ... } = useApp();
```

---

## 🎨 Styling Notes

### Menu Button Sizing
- **List View**: 32×32 px (matches tick button)
- **Card View**: 24×24 px (smaller for compact layout)

### Menu Modal
- **Positioning**: Centered on screen
- **Border Radius**: 12-10px depending on component
- **Backdrop**: 50% black transparent overlay
- **Shadow**: Subtle elevation shadow

### Edit Modal
- **Positioning**: Slide from bottom animation
- **Content**: Same as Add Modal
- **Button**: "Save Changes" instead of "Add Habit"

---

## ✅ Error Handling

### removeHabit()
```typescript
try {
  const updatedHabits = habits.filter(h => h.id !== habitId);
  await saveHabits(updatedHabits);
  const updatedLogs = habitLogs.filter(log => log.habitId !== habitId);
  await saveHabitLogs(updatedLogs);
} catch (error) {
  console.error('Failed to remove habit:', error);
  throw error;
}
```

### updateHabit()
```typescript
try {
  const updatedHabits = habits.map(h => 
    h.id === habitId ? { ...h, ...updates } : h
  );
  await saveHabits(updatedHabits);
} catch (error) {
  console.error('Failed to update habit:', error);
  throw error;
}
```

---

## 🔗 Dependencies

### New Imports Added
- `Modal` from 'react-native'
- `Alert` from 'react-native'

### Existing Dependencies Used
- `useCallback` - Memoize handlers
- `useState` - Local state management
- `useRef` - Store refs
- `MaterialIcons` - Edit and delete icons

---

## 📊 Component Tree

```
HabitGrid
├── HabitCardList
│   ├── Menu Modal (edit/delete)
│   └── Habit Card UI
├── HabitCardTile
│   ├── Menu Modal (edit/delete)
│   └── Habit Card UI (grid)
├── Edit Habit Modal
│   ├── TextInput (title)
│   ├── Color Selector
│   ├── Icon Selector
│   └── Save Button
└── HabitDetailModal
```

---

## 🚀 Performance Considerations

1. **Memoized Callbacks**: All handlers use useCallback to prevent unnecessary re-renders
2. **Modal Optimization**: Modal only mounts when visible
3. **State Separation**: Edit state separate from add modal state (could be optimized further)
4. **No Cascading Updates**: Direct updates via updateHabit, not through habits array

---

## 🐛 Known Limitations & Future Improvements

1. **No Undo**: Deleted habits can't be recovered
   - Could add "Undo" toast notification after delete

2. **Edit Modal Reuses States**: showAddModal and edit states share inputs
   - Could extract to custom hook for cleaner code

3. **No Batch Operations**: Can't edit/delete multiple habits at once
   - Could add select mode for multiple operations

4. **Limited Validation**: Only checks for title and icon
   - Could add more comprehensive validation

5. **No Loading States**: Operations feel instant (good for UX, but no feedback)
   - Could add loading spinner for async operations

---

## 📝 Testing Guide

### Unit Tests to Add
```typescript
// Test removeHabit removes habit and logs
test('removeHabit removes habit and associated logs', async () => {
  await removeHabit('habit-1');
  expect(habits).not.toContainEqual(expect.objectContaining({ id: 'habit-1' }));
  expect(habitLogs.filter(l => l.habitId === 'habit-1')).toEqual([]);
});

// Test updateHabit updates properties
test('updateHabit updates habit properties', async () => {
  await updateHabit('habit-1', { title: 'New Title', color: '#FF0000' });
  const updated = habits.find(h => h.id === 'habit-1');
  expect(updated.title).toBe('New Title');
  expect(updated.color).toBe('#FF0000');
});
```

### Integration Tests
```typescript
// Simulate full edit flow
test('Edit habit flow works end-to-end', async () => {
  // 1. User taps edit
  // 2. Modal opens with pre-filled values
  // 3. User changes title and color
  // 4. User saves
  // 5. Verify habit updated in list
});

// Simulate full delete flow
test('Delete habit flow works end-to-end', async () => {
  // 1. User taps delete
  // 2. Confirmation shows
  // 3. User confirms
  // 4. Verify habit removed from list
  // 5. Verify no logs remain
});
```

---

## 🔐 Security Considerations

1. ✅ **Delete Confirmation**: Prevents accidental deletion
2. ✅ **Input Validation**: Requires title and icon before save
3. ✅ **AsyncStorage Encryption**: Consider for sensitive data
4. ✅ **No Sensitive Data**: Habit data isn't sensitive
5. ⚠️ **No Rate Limiting**: Could add delay after rapid deletes

---

## 📚 Related Documentation

- [HABIT_SECTION_MENU.md](HABIT_SECTION_MENU.md) - Feature overview
- [HABIT_MENU_USER_GUIDE.md](HABIT_MENU_USER_GUIDE.md) - User instructions
- [providers/AppProvider.tsx](providers/AppProvider.tsx) - Context source
- [components/HabitGrid.tsx](components/HabitGrid.tsx) - Main component

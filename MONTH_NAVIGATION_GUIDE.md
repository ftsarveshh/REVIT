# Implementation Guide - Month-Based Swipe Navigation

## Quick Start for Developers

### Understanding the Flow

```
User Action
    ↓
Swipe Gesture (PanResponder)
    ↓
Calculate new month (navigateMonth)
    ↓
Update displayedMonth state
    ↓
Component re-renders
    ↓
Grid rebuilds for new month
    ↓
scrollToEnd() positions grid
    ↓
Adjacent months preloaded
```

---

## Core Patterns

### 1. Month Navigation Pattern

```typescript
// Initialize navigation state (done once on mount)
const [monthNavState] = useState<MonthNavigationState>(() => 
  initializeMonthNavigation()
);

// Track currently displayed month
const [displayedMonth, setDisplayedMonth] = useState<string>(() => 
  getCurrentMonth()
);

// Navigate to adjacent month (in gesture handler)
const newMonth = navigateMonth(displayedMonth, 1, monthNavState); // +1 = next month
setDisplayedMonth(newMonth);
```

### 2. Gesture Detection Pattern

```typescript
const panResponder = useRef(
  PanResponder.create({
    // Require 5px of movement to start
    onMoveShouldSetPanResponder: (evt, { dx }) => Math.abs(dx) > 5,
    
    // Handle release
    onPanResponderRelease: (evt, { dx, vx }) => {
      // Require 20px movement to navigate
      if (Math.abs(dx) < SWIPE_THRESHOLD) return;
      
      // Navigate based on direction
      if (dx > SWIPE_THRESHOLD) {
        // RIGHT swipe → older month
        const newMonth = navigateMonth(displayedMonth, -1, monthNavState);
        setDisplayedMonth(newMonth);
      } else if (dx < -SWIPE_THRESHOLD) {
        // LEFT swipe → more recent month
        const newMonth = navigateMonth(displayedMonth, 1, monthNavState);
        setDisplayedMonth(newMonth);
      }
    },
  })
).current;

// Attach to component
<TouchableOpacity {...panResponder.panHandlers}>
```

### 3. Dynamic Grid Building Pattern

```typescript
// Get all dates for the displayed month
const monthDates = useMemo(() => {
  return getDatesInMonth(displayedMonth);
}, [displayedMonth]);

// Build grid with month data (padded to 35 days)
const miniGrid = useMemo(() => {
  const dates: string[] = [];
  const currentMonthDates = getDatesInMonth(displayedMonth);

  if (currentMonthDates.length >= MINI_GRID_DAYS) {
    // Month has enough days, use last 35
    dates.push(...currentMonthDates.slice(-MINI_GRID_DAYS));
  } else {
    // Pad with previous month
    const neededDays = MINI_GRID_DAYS - currentMonthDates.length;
    const prevMonthStr = /* calculate previous month */;
    const prevMonthDates = getDatesInMonth(prevMonthStr);
    
    dates.push(...prevMonthDates.slice(-neededDays));
    dates.push(...currentMonthDates);
  }

  // Map dates to habit log data
  return dates.map((dateStr) => ({
    date: dateStr,
    completed: !!habitLogsMap.get(`${habit.id}|${dateStr}`)?.completed,
    isToday: dateStr === today,
  }));
}, [displayedMonth, habitLogsMap, habit.id, today]);
```

### 4. Auto-Positioning Pattern

```typescript
// Position grid on mount and month change
useEffect(() => {
  if (scrollViewRef.current) {
    setTimeout(() => {
      // Scroll to end to show today on right edge
      scrollViewRef.current?.scrollToEnd({ animated: false });
    }, 100);
  }
}, [displayedMonth]); // Dependency on displayedMonth
```

### 5. Preloading Pattern

```typescript
// Preload adjacent months for smooth navigation
useEffect(() => {
  const preloadQueue = getPreloadQueue();
  const cacheManager = getMonthCacheManager();

  // Calculate adjacent months
  const nextMonth = navigateMonth(displayedMonth, 1, monthNavState);
  const prevMonth = navigateMonth(displayedMonth, -1, monthNavState);

  // Queue if not cached
  if (!cacheManager.getMonthCache(nextMonth)) {
    preloadQueue.enqueue(nextMonth, 'low');
  }
  if (!cacheManager.getMonthCache(prevMonth)) {
    preloadQueue.enqueue(prevMonth, 'low');
  }
}, [displayedMonth, monthNavState]);
```

---

## Common Patterns to Avoid

### ❌ Don't: Direct date manipulation
```typescript
// WRONG - Can introduce off-by-one errors
const date = new Date(2026, 1); // February, but may be wrong
date.setDate(date.getDate() + 1);
```

### ✅ Do: Use utility functions
```typescript
// RIGHT - Month utilities handle all edge cases
const nextMonth = navigateMonth("2026-02", 1, monthNavState);
```

### ❌ Don't: Recreate navigation state every render
```typescript
// WRONG - New object every render
const navState = initializeMonthNavigation();
```

### ✅ Do: Initialize once and reuse
```typescript
// RIGHT - Created once on mount
const [monthNavState] = useState(() => initializeMonthNavigation());
```

### ❌ Don't: Direct state mutations
```typescript
// WRONG - Mutating cache directly
cache.set(month, data);
```

### ✅ Do: Use cache manager
```typescript
// RIGHT - Use the manager API
getMonthCacheManager().setMonthCache(month, data);
```

---

## Integration Examples

### Example 1: Add Month Navigation to Existing Component

```typescript
// Before: Static display
<Text>{new Date().toLocaleString('default', { month: 'short', year: 'numeric' })}</Text>

// After: Dynamic display
import { getCurrentMonth, formatMonth } from '@/utilities/monthNavigationUtils';

const [displayedMonth, setDisplayedMonth] = useState(() => getCurrentMonth());

<Text>{formatMonth(displayedMonth)}</Text>
```

### Example 2: Respond to Month Changes

```typescript
// Whenever user swipes to new month
useEffect(() => {
  console.log(`Viewing ${formatMonth(displayedMonth)}`);
  
  // Refresh any data
  // Scroll to position
  // Preload adjacent months
  // Update analytics
}, [displayedMonth]);
```

### Example 3: Check Boundaries

```typescript
const { isAtMin, isAtMax } = isAtBoundary(displayedMonth, monthNavState);

if (isAtMax) {
  // Show "No newer months" indicator
}

if (isAtMin) {
  // Show "Oldest available month" indicator
}
```

---

## Performance Best Practices

### 1. Memoize Expensive Calculations

```typescript
// Calculate grid once, reuse many times
const gridMatrix = useMemo(() => {
  return Array.from({ length: 5 }, (_, rowIdx) =>
    miniGrid.slice(rowIdx * 7, (rowIdx + 1) * 7)
  );
}, [miniGrid]); // Only recalculate when miniGrid changes
```

### 2. Use Callback for Event Handlers

```typescript
// Prevent unnecessary re-renders of child components
const handleSwipe = useCallback((newMonth: string) => {
  setDisplayedMonth(newMonth);
}, []);
```

### 3. Leverage Cache for Repeated Access

```typescript
// First access: Calculate and cache
const data = getOrCreateMonthCache(habitId, month, loaderFn);

// Subsequent accesses: Use cache
const cached = getMonthCacheManager().getMonthCache(month);
```

### 4. Batch State Updates

```typescript
// Instead of multiple setState calls
setDisplayedMonth(newMonth);
setOffset(0);
setSomething(else);

// Consider using a single state object if related
const [state, setState] = useState({
  displayedMonth: getCurrentMonth(),
  offset: 0,
  something: else,
});
```

---

## Testing Patterns

### Unit Testing Example

```typescript
import { navigateMonth, getCurrentMonth, isAtBoundary } from '@/utilities/monthNavigationUtils';

describe('Month Navigation', () => {
  it('navigates forward correctly', () => {
    const state = {
      currentMonth: '2026-01',
      minMonth: '2025-03',
      maxMonth: '2026-02',
    };
    
    const result = navigateMonth('2026-01', 1, state);
    expect(result).toBe('2026-02');
  });

  it('clamps at maximum', () => {
    const state = {
      currentMonth: '2026-02',
      minMonth: '2025-03',
      maxMonth: '2026-02',
    };
    
    const result = navigateMonth('2026-02', 1, state);
    expect(result).toBe('2026-02'); // Stays at max
  });

  it('detects boundaries', () => {
    const state = {
      currentMonth: '2026-02',
      minMonth: '2025-03',
      maxMonth: '2026-02',
    };
    
    const atMin = isAtBoundary('2025-03', state);
    expect(atMin.isAtMin).toBe(true);
    expect(atMin.isAtMax).toBe(false);
  });
});
```

### Integration Testing Example

```typescript
describe('HabitCardTile Month Navigation', () => {
  it('displays correct month on mount', () => {
    const { getByText } = render(<HabitCardTile {...mockProps} />);
    
    const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
    expect(getByText(currentMonth)).toBeTruthy();
  });

  it('updates month on swipe', () => {
    const { getByTestId } = render(<HabitCardTile {...mockProps} />);
    const card = getByTestId('habit-card');
    
    fireEvent(card, 'panResponderRelease', { dx: -30 });
    
    // Verify month updated
    // Verify grid updated
  });
});
```

---

## Debugging Tips

### 1. Check Month Navigation State

```typescript
// Add to component
useEffect(() => {
  console.log('Month Navigation:', {
    displayedMonth,
    monthNavState,
    isAtMin: isAtBoundary(displayedMonth, monthNavState).isAtMin,
    isAtMax: isAtBoundary(displayedMonth, monthNavState).isAtMax,
  });
}, [displayedMonth, monthNavState]);
```

### 2. Verify Gesture Detection

```typescript
// Add to PanResponder handler
onPanResponderRelease: (evt, { dx, vx }) => {
  console.log('Gesture:', { dx, vx, threshold: SWIPE_THRESHOLD });
  console.log('Detected:', dx > SWIPE_THRESHOLD ? 'RIGHT' : dx < -SWIPE_THRESHOLD ? 'LEFT' : 'NONE');
};
```

### 3. Monitor Cache Usage

```typescript
// Check cache statistics
const stats = getMonthCacheManager().getStats();
console.log('Cache Stats:', stats);
// Output: { size: 3, months: ['2026-01', '2026-02', '2025-12'] }
```

### 4. Track Re-renders

```typescript
// Add to component
useEffect(() => {
  console.log('HabitCardTile re-rendered');
  console.log('Mini grid length:', miniGrid.length);
  console.log('Grid matrix rows:', gridMatrix.length);
}, [miniGrid, gridMatrix]);
```

---

## Common Issues and Solutions

### Issue: Grid not showing data for selected month

**Cause**: `miniGrid` memoization dependencies might be missing

**Solution**:
```typescript
// Ensure all dependencies are included
const miniGrid = useMemo(() => {
  // ...
}, [displayedMonth, habitLogsMap, habit.id, today]); // ✅ All present
```

### Issue: Scroll not positioning to end

**Cause**: ScrollView ref might be null or not ready

**Solution**:
```typescript
useEffect(() => {
  // Defer scroll to ensure DOM is ready
  setTimeout(() => {
    scrollViewRef.current?.scrollToEnd({ animated: false });
  }, 0); // Or higher value if still issues
}, [displayedMonth]);
```

### Issue: Swipe feels sluggish

**Cause**: Heavy calculations in gesture handler

**Solution**:
```typescript
// Move heavy calculations to useMemo
const monthNavState = useState(...); // Already memoized
const navigatedMonth = navigateMonth(...); // Lightweight

// In gesture handler, just update state
setDisplayedMonth(navigatedMonth); // Fast
```

### Issue: Memory usage growing over time

**Cause**: Cache not respecting TTL or size limits

**Solution**:
```typescript
// Verify cache is clearing old entries
const manager = getMonthCacheManager();
// Monitor via manager.getStats()
// Cache auto-evicts oldest entries when size > MAX_CACHE_SIZE
// Cache auto-invalidates entries after CACHE_TTL
```

---

## Best Practices Summary

✅ Always use month utilities for calculations  
✅ Memoize expensive grid calculations  
✅ Use PanResponder for reliable gesture detection  
✅ Keep scroll positioning in useEffect with displayedMonth dependency  
✅ Preload adjacent months asynchronously  
✅ Use cache manager for data persistence  
✅ Check boundaries before navigating  
✅ Keep gesture threshold at reasonable value (20px)  
✅ Test month transitions at year boundaries  
✅ Monitor performance with cache statistics  

---

## Related Documentation

- `MONTH_NAVIGATION_COMPLETE.md` - Full feature documentation
- `MONTH_NAVIGATION_VERIFICATION.md` - Test coverage and validation
- `monthNavigationUtils.ts` - Utility function source code
- `monthCacheManager.ts` - Cache implementation source code
- `components/HabitCardTile.tsx` - Component integration example

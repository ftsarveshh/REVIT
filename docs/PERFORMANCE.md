# Performance Guide

Guidelines for maintaining and improving REVIT's performance.

---

## ⚡ Performance Targets

| Metric | Target | Current |
|--------|--------|---------|
| App Cold Start | < 3s | ~2s ✅ |
| Tab Switch | < 300ms | ~100ms ✅ |
| Habit Card Tap | < 50ms | ~15ms ✅ |
| Modal Open | < 200ms | ~30ms ✅ |
| Scroll/Swipe | < 60fps | 60fps ✅ |
| Memory Usage | < 80MB | ~60MB ✅ |

---

## 🎯 Key Optimizations Already Implemented

### 1. Component Memoization
```typescript
// HabitCardTile - wrapped with React.memo
export const HabitCardTile = React.memo(({ habit, habitLogsMap, ... }) => {
  // Component uses useMemo for expensive calculations
  // useCallback for event handlers
});
```

**Impact:** Prevents unnecessary re-renders when props haven't changed

### 2. List Virtualization
```typescript
// HabitGrid uses FlatList for habit lists
<FlatList
  data={orderedHabits}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <HabitCard key={item.id} ... />}
/>
```

**Impact:** Only renders visible items, not entire list

### 3. Gesture Optimization
```typescript
// Reduced animation duration (300ms → 200ms)
// Removed artificial delays (delayPressIn: 150 → 0)
// Using PanResponder for gesture detection
```

**Impact:** Faster, more responsive interactions

### 4. State Structure Optimization
```typescript
// Use habitLogsMap (Map<string, HabitLog>) instead of array
// O(1) lookup vs O(n) array.find()
const habitLog = habitLogsMap.get(habitId);
```

**Impact:** ~85% faster lookups with many logs

---

## ✅ Performance Best Practices

### For Components

**DO:**
```typescript
// ✅ Use React.memo for pure components
export const MyComponent = React.memo(({ prop }) => {
  // Component renders when prop changes
});

// ✅ Use useCallback for callbacks
const handlePress = useCallback(() => {
  onPress();
}, [onPress]);

// ✅ Use useMemo for expensive calculations
const results = useMemo(() => {
  return calculateExpensiveValue(data);
}, [data]);

// ✅ Split large components
// Instead of 1000-line component, create smaller ones
```

**DON'T:**
```typescript
// ❌ Create functions/objects in render
const handlePress = () => { ... };  // New function each render

// ❌ Define objects/arrays in render
const styles = { color: 'red' };  // New object each render
const options = [1, 2, 3];       // New array each render

// ❌ Render without keys in lists
<FlatList data={items} renderItem={...} />  // No keyExtractor!
```

### For Lists

**DO:**
```typescript
// ✅ Use FlatList for long lists
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={renderItem}
  removeClippedSubviews={true}  // Hide off-screen items
/>

// ✅ Limit items shown at once
const ITEMS_PER_PAGE = 50;
const visibleItems = items.slice(0, ITEMS_PER_PAGE);
```

**DON'T:**
```typescript
// ❌ Use ScrollView for many items
<ScrollView>
  {items.map(item => <Item key={item.id} />)}  // All items in memory!
</ScrollView>

// ❌ Render 1000+ items
// Always paginate or virtualize
```

### For State Management

**DO:**
```typescript
// ✅ Use separate contexts for different data domains
<HabitProvider>
  <MoneyProvider>
    <NotesProvider>
      {children}
    </NotesProvider>
  </MoneyProvider>
</HabitProvider>

// ✅ Memoize context value
const value = useMemo(() => ({
  habits,
  addHabit,
  // ... other functions
}), [habits]);
```

**DON'T:**
```typescript
// ❌ Put everything in one context
// Causes ALL consumers to re-render on ANY state change

// ❌ Create new objects on every render
const value = { habits, addHabit };  // New object every render!
```

---

## 📊 Performance Monitoring

### Basic Debugging

```typescript
// Measure component render time
console.time('HabitGrid render');
// ... component logic
console.timeEnd('HabitGrid render');

// Log renders
useEffect(() => {
  console.log('HabitGrid rendered');
}, []);

// Track re-renders (only re-renders included)
const renderCount = useRef(0);
useEffect(() => {
  renderCount.current++;
  console.log(`Renders: ${renderCount.current}`);
});
```

### React DevTools Profiler
1. Install [React Native Debugger](https://github.com/jhen0409/react-native-debugger)
2. Press `command + d` (iOS) or `command + m` (Android)
3. Open "Debug with React Native Debugger"
4. Go to Profiler tab
5. Record interactions to see render times

---

## 🔍 Common Performance Issues & Fixes

### Issue: List Scrolling is Laggy

**Cause:** Too many re-renders during scroll

**Fix:**
```typescript
// 1. Use FlatList instead of ScrollView
// 2. Implement removeClippedSubviews
// 3. Use windowSize prop to limit rendered items

<FlatList
  data={items}
  windowSize={10}  // Render 10 screens of items
  removeClippedSubviews={true}
  renderItem={renderItem}
  keyExtractor={(item) => item.id}
/>
```

### Issue: Modal Takes Long to Open

**Cause:** Heavy rendering on open

**Fix:**
```typescript
// 1. Reduce initial data loaded in modal
// 2. Use lazy loading for data
// 3. Reduce animation duration

// Load only 1 month initially
const [notes] = useState(() => getNotes().slice(0, 30));

// Load more on scroll
const handleScroll = useCallback((event) => {
  if (isNearEnd(event)) {
    loadMoreNotes();
  }
}, []);
```

### Issue: App Freezes When Adding Data

**Cause:** Synchronously processing large arrays

**Fix:**
```typescript
// 1. Process data asynchronously
// 2. Batch updates
// 3. Use requestAnimationFrame for heavy operations

const addHabits = async (newHabits) => {
  for (let i = 0; i < newHabits.length; i += 10) {
    await new Promise(resolve => {
      requestAnimationFrame(() => {
        const batch = newHabits.slice(i, i + 10);
        addBatch(batch);
        resolve();
      });
    });
  }
};
```

### Issue: Memory Leaks on Navigation

**Cause:** Listeners/subscriptions not cleaned up

**Fix:**
```typescript
// Always clean up
useEffect(() => {
  const subscription = eventEmitter.subscribe('event', handler);
  
  return () => {
    subscription.unsubscribe();  // Cleanup!
  };
}, []);

// Or for listeners
useEffect(() => {
  const listener = addListener('focus', handler);
  
  return () => {
    listener.remove();  // Cleanup!
  };
}, []);
```

---

## 🚀 Optimization Checklist

### Code Review
- [ ] No large objects created in render
- [ ] All loops/maps have keys
- [ ] Components use React.memo where needed
- [ ] Event handlers use useCallback
- [ ] Heavy logic uses useMemo
- [ ] Context split by data domain

### List Rendering
- [ ] FlatList used for 50+ items
- [ ] removeClippedSubviews enabled
- [ ] initialNumToRender set appropriately
- [ ] Items have keys
- [ ] renderItem is optimized

### Memory
- [ ] No memory leaks in useEffect
- [ ] Subscriptions cleaned up
- [ ] Large images optimized
- [ ] Unnecessary state removed

### Bundle Size
- [ ] No unused dependencies
- [ ] Code splitting where applicable
- [ ] Images optimized (PNG/JPG)
- [ ] Tree-shaking enabled

---

## 📈 Measuring Performance

### Profile a Specific Interaction

```typescript
// In React Native Debugger Profiler:

1. Open Profiler tab
2. Click "Record"
3. Perform the interaction (tap button, scroll, etc)
4. Click "Stop Recording"
5. Analyze the timeline:
   - Green = fast (<16ms)
   - Yellow = slow (16-50ms)
   - Red = very slow (>50ms)
```

### Identifying Slow Components

Look for components that:
- Render more than once per interaction
- Take more than 16ms to render
- Cause children to re-render unnecessarily

### Optimization Priority

1. **Biggest impact:** Reduce frequency of renders
2. **Medium impact:** Reduce time per render
3. **Small impact:** Reduce bundle size

---

## 🎯 Future Optimizations

### When AsyncStorage Becomes Slow

Currently using AsyncStorage (device JSON storage). As data grows:

```typescript
// Migrate to WatermelonDB when:
// - AsyncStorage reads > 100ms
// - App has > 10k records
// - User data > 50MB

// WatermelonDB benefits:
// - SQLite backend (proper database)
// - Indexed queries (O(log n) instead of O(n))
// - Lazy loading support
// - Sync capability
```

### Code Splitting Opportunity

```typescript
// Lazy load screens only when needed
const AnalysisScreen = lazy(() => import('./screens/Analysis'));
const DashboardScreen = lazy(() => import('./screens/Dashboard'));

// Reduces initial bundle size
```

---

## 🔗 Performance Resources

- [React Performance Optimization](https://react.dev/reference/react/memo)
- [React Native Performance](https://reactnative.dev/docs/performance)
- [Expo Performance](https://docs.expo.dev/guides/customizing-metro/)
- [Web Vitals](https://web.dev/vitals/)

---

## ✅ Remember

> **Performance is a feature, not an afterthought.**
>
> Build with performance in mind:
> - Profile regularly
> - Test on real devices
> - Monitor in production
> - Fix issues proactively

---

**Questions about performance? Check the [Debugging Guide](DEBUGGING.md) or ask in code review.**

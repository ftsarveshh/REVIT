# Debugging Guide

Common debugging techniques and troubleshooting for REVIT development.

---

## 🔍 Debugging Tools

### 1. Console Logging

**Basic logging:**
```typescript
console.log('Value:', value);
console.warn('Warning:', message);
console.error('Error:', error);
console.info('Info:', data);
console.table(arrayOfObjects);
```

**View in:**
- Terminal where `npm start` is running
- React Native Debugger
- Device logs (Xcode for iOS, Android Studio for Android)

### 2. React Native Debugger

**Setup:**
```bash
# Download: https://github.com/jhen0409/react-native-debugger
# Install and launch
# Press Cmd+Shift+D (Mac) or similar to enable debugging
```

**Features:**
- Console logs
- Network requests
- Redux store inspection
- Component tree
- Performance profiler

### 3. VS Code Debugger

Enable debugging in VS Code:

**.vscode/launch.json:**
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "React Native",
      "request": "launch",
      "type": "reactnativedebugger",
      "cwd": "${workspaceFolder}",
      "platform": "ios"
    }
  ]
}
```

### 4. XCode Debugger (iOS)

```bash
npm run ios
# Opens Xcode with built-in debugging
# Set breakpoints, step through code, inspect variables
```

### 5. Android Studio Debugger (Android)

```bash
npm run android
# Opens Android Studio with debugging
# Use built-in debugger to step through code
```

---

## 🐛 Common Issues & Solutions

### App Crashes Immediately

**Symptoms:** App opens and closes instantly

**Setup:**
```typescript
// In app/_layout.tsx, wrap app in error boundary:
import { ErrorBoundary } from './components/ErrorBoundary';

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <Stack>
        {/* ... */}
      </Stack>
    </ErrorBoundary>
  );
}
```

**Debugging:**
```bash
# 1. Check terminal output for error
npm start
# Look for red error message

# 2. Check Xcode debugger (iOS)
# Or Android Logcat (Android)

# 3. Add try-catch blocks
try {
  // risky operation
} catch (error) {
  console.error('Caught error:', error);
}
```

### Component Not Rendering

**Symptoms:** Expected UI doesn't appear

**Check:**
```typescript
// 1. Component is imported
import { MyComponent } from './components/MyComponent';

// 2. Component is exported
export const MyComponent = () => { ... };

// 3. JSX is returned
return <MyComponent />;

// 4. Props are passed correctly
<MyComponent prop1="value" prop2={123} />

// 5. Conditional rendering isn't blocking it
{showComponent && <MyComponent />}
```

**Debug:**
```typescript
// Add logging to component
export const MyComponent = () => {
  useEffect(() => {
    console.log('MyComponent mounted');
    return () => console.log('MyComponent unmounted');
  }, []);

  console.log('MyComponent rendering');
  return <View>Content</View>;
};
```

### State Not Updating

**Symptoms:** State changes but UI doesn't reflect it

**Common causes:**
```typescript
// ❌ WRONG: Mutating state directly
state.property = newValue;
setState(state);  // Doesn't trigger re-render

// ✅ CORRECT: Create new object
setState({ ...state, property: newValue });

// ❌ WRONG: Modifying array
state.push(newItem);
setState(state);

// ✅ CORRECT: Create new array
setState([...state, newItem]);
```

**Debug:**
```typescript
// Add logging to see if setState is called
const [value, setValue] = useState(0);

const handleUpdate = () => {
  console.log('Before:', value);
  setValue(value + 1);
  console.log('After (won\'t change yet):', value);
};

useEffect(() => {
  console.log('State updated:', value);
}, [value]);
```

### Navigation Not Working

**Symptoms:** Tapping button doesn't navigate

**Check:**
```typescript
// 1. Navigation structure correct (app/(tabs)/)
// 2. Using correct navigation API
import { useNavigation } from '@react-navigation/native';

const navigation = useNavigation();
const handleNavigate = () => {
  navigation.navigate('habits');  // Tab name must match
};

// 3. Tab names must match _layout.tsx
// 4. Not in loading state
```

**Debug:**
```typescript
const handleNavigate = () => {
  try {
    console.log('Navigating to...');
    navigation.navigate('habits');
    console.log('Navigation called');
  } catch (error) {
    console.error('Navigation error:', error);
  }
};
```

### Performance Issues (Lag/Freeze)

**Symptoms:** UI stutters, app becomes unresponsive

**Diagnose with React Profiler:**
```bash
# In React Native Debugger:
1. Open Profiler tab
2. Click Record
3. Trigger slow interaction
4. Click Stop
5. Look for red bars (slow renders)
```

**Common causes:**
```typescript
// ❌ Re-rendering too often
const [data, setData] = useState(items);
// Updates setData many times per second

// ✅ Throttle/debounce updates
import { debounce } from 'lodash';
const debouncedUpdate = debounce(setData, 300);

// ❌ Heavy calculations in render
const result = expensiveCalculation(data);

// ✅ Use useMemo
const result = useMemo(() => expensiveCalculation(data), [data]);
```

### Memory Leaks

**Symptoms:** App gets slower over time, eventually crashes

**Debug:**
```typescript
// In React Native Debugger > Memory tab
// Watch for memory that doesn't get released

// Common sources:
// 1. Listeners not removed
useEffect(() => {
  const listener = eventEmitter.on('event', handler);
  return () => listener.remove();  // Must cleanup!
}, []);

// 2. Subscriptions not unsubscribed
useEffect(() => {
  const subscription = observable.subscribe(handler);
  return () => subscription.unsubscribe();  // Must cleanup!
}, []);

// 3. Timers not cleared
useEffect(() => {
  const timer = setTimeout(() => { ... }, 1000);
  return () => clearTimeout(timer);  // Must cleanup!
}, []);
```

### Data Not Persisting

**Symptoms:** Data is lost when app closes

**Check:**
```typescript
// 1. Repository methods are async
const addHabit = async (habit: Habit) => {
  await habitRepository.add(habit);  // Wait for save!
};

// 2. AsyncStorage calls are awaited
const habits = await AsyncStorage.getItem('habits');

// 3. Data is saved on every change
useEffect(() => {
  // Save to storage when data changes
  saveToStorage();
}, [data]);
```

---

## 🔧 Debugging Techniques

### Console Grouping

```typescript
console.group('Habit Update');
console.log('Old:', oldHabit);
console.log('New:', newHabit);
console.log('Changed fields:', changedFields);
console.groupEnd();

// Output is grouped in console
```

### Conditional Logging

```typescript
const DEBUG = true;  // Toggle for production

const debugLog = (message, data) => {
  if (DEBUG) {
    console.log(message, data);
  }
};

debugLog('Loading habits', habits);
```

### Performance Timing

```typescript
console.time('HabitGrid render');
// ... code to measure
console.timeEnd('HabitGrid render');
// Output: "HabitGrid render: 45.234ms"
```

### Network Request Logging

```typescript
// Interceptor for all network calls
const originalFetch = fetch;
global.fetch = (url, options) => {
  console.log('Fetch:', url, options);
  return originalFetch(url, options)
    .then(response => {
      console.log('Response:', response.status, response.statusText);
      return response;
    })
    .catch(error => {
      console.error('Fetch error:', url, error);
      throw error;
    });
};
```

---

## 🎯 Step-by-Step Debugging

### Issue: Component renders but is empty

```typescript
// Step 1: Check if component mounts
console.log('Component mounted');

// Step 2: Check if data loads
useEffect(() => {
  console.log('Loading data...');
  loadData().then(data => {
    console.log('Data loaded:', data);
    setData(data);
  });
}, []);

// Step 3: Check if state updates
useEffect(() => {
  console.log('Data updated:', data);
}, [data]);

// Step 4: Check if JSX is correct
return (
  <View>
    {data ? (
      <Text>{data.name}</Text>
    ) : (
      <Text>No data</Text>
    )}
  </View>
);
```

### Issue: Button doesn't respond to taps

```typescript
// Step 1: Check if TouchableOpacity is used
// (not just <View>)

// Step 2: Check if handler is called
const handlePress = () => {
  console.log('Pressed!');
};

// Step 3: Check if onPress prop is passed
<TouchableOpacity onPress={handlePress}>
  <Text>Tap me</Text>
</TouchableOpacity>

// Step 4: Check if disabled prop blocks it
// <TouchableOpacity disabled={true}>
// ^ This prevents onPress from firing

// Step 5: Check if activeOpacity visual feedback works
<TouchableOpacity 
  onPress={handlePress}
  activeOpacity={0.7}
>
  <Text>Tap me</Text>
</TouchableOpacity>
```

---

## 📋 Debugging Checklist

Before submitting a bug report:

- [ ] Cleared cache: `npm install` or `npm start -- --reset-cache`
- [ ] Tested on real device (not just simulator)
- [ ] Checked console for errors
- [ ] Reproduced issue consistently
- [ ] Identified exact steps to reproduce
- [ ] Checked if issue is in latest code
- [ ] Tested with simplified example

---

## 🆘 Getting Help

### Create Issue with:
1. **Title:** Clear description of the problem
2. **Reproduction steps:** How to reproduce it
3. **Expected behavior:** What should happen
4. **Actual behavior:** What actually happens
5. **Console output:** Full error message/logs
6. **Device:** iPhone/Android, OS version
7. **REVIT version:** From app.json

### Example Issue:
```
Title: Habit card fails to update after adding new habit

Steps to reproduce:
1. Open Habits tab
2. Click "Add Habit" button
3. Enter habit name and select color
4. Click Save

Expected: New habit appears in grid
Actual: Grid doesn't update, no error shown

Console output:
(None - no errors shown)

Device: iPhone 12, iOS 16.3
REVIT: 1.0.0
```

---

## 📚 Resources

- [React Debugging](https://react.dev/learn/debugging)
- [React Native Debugging](https://reactnative.dev/docs/debugging)
- [Expo Debugging](https://docs.expo.dev/debugging/debugging-tools/)

---

**Happy debugging! 🔍**

Remember: The best debugging is preventing bugs with good code practices!

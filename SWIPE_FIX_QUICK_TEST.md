# SWIPE FIX - QUICK TEST GUIDE

## One-Minute Test (Verify Fix Works)

1. Open app on Habits tab
2. Select **Option 2** (card view)
3. You see **February 2026** 
4. **Swipe RIGHT** (drag your finger ~50px to the right)
5. ✅ Month should change to **January 2026**

**If it works → Fix is complete ✅**  
**If it doesn't work → See debug section below**

---

## Full Test Suite (8 Tests)

### Test 1: Basic RIGHT Swipe (Older Month)
- Current: February 2026
- Action: Swipe RIGHT
- Expected: January 2026 ✅
- Console: `[Swipe Detected]` → `[RIGHT Swipe]` → `[Month Updated]`

### Test 2: Basic LEFT Swipe (Newer Month)  
- Current: January 2026
- Action: Swipe LEFT
- Expected: February 2026 ✅
- Console: `[Swipe Detected]` → `[LEFT Swipe]` → `[Month Updated]`

### Test 3: Multiple Consecutive Swipes
- Action: Swipe RIGHT 5 times rapidly
- Expected: January, December, November, October, September ✅
- Each swipe should work smoothly

### Test 4: Minimum Boundary (March 2025)
- Action: Swipe RIGHT repeatedly until stuck
- Expected: Stops at March 2025, won't go further ✅
- Console: `[Month Updated]` stops appearing

### Test 5: Maximum Boundary (February 2026)
- Action: Swipe LEFT repeatedly until stuck  
- Expected: Stops at February 2026, won't go further ✅
- Console: `[Month Updated]` stops appearing

### Test 6: Escape from Boundary
- Current: March 2025 (stuck at min)
- Action: Swipe LEFT
- Expected: April 2025 ✅
- Boundary doesn't trap you

### Test 7: Data Persists Across Swipes
- Current: February 2026
- Action: Toggle a cell (e.g., Feb 5)
- Action: Swipe RIGHT
- Action: Swipe LEFT back to February 2026
- Expected: Feb 5 still toggled ✅

### Test 8: Card Press Still Works
- Current: Any month
- Action: Swipe RIGHT → Month changes
- Action: Slow press (no movement) on same card
- Expected: Navigation to detail view (not swipe) ✅

---

## Console Monitoring

Open DevTools → Console tab → Filter for `[Swipe`

### Successful Swipe Pattern
```
[Swipe Detected] dx=45, currentMonth=2026-02
[RIGHT Swipe] 2026-02 → 2026-01
[Month Updated] 2026-02 → 2026-01
```

### Ignored Swipe (Too Small)
```
[Swipe Detected] dx=10, currentMonth=2026-02
[Swipe Ignored] dx=10 < SWIPE_THRESHOLD=20
```
→ This is OK, just increase swipe distance

### Boundary Hit (Still Updates Internal State)
```
[Swipe Detected] dx=45, currentMonth=2025-03
[RIGHT Swipe] 2025-03 → 2025-03
[Month Updated] 2025-03 → 2025-03
```
→ This is OK, month tries to go backward but clamps to min

---

## Failure Scenarios & Fixes

### ❌ Swipe Not Working at All
- **Check 1**: Is `[Swipe Detected]` appearing in console?
  - NO → Gesture not being recognized
    - Try swiping with larger movement (>50px)
    - Try slower swipe (not too fast)
  - YES → Check next step

- **Check 2**: Is `[RIGHT Swipe]` or `[LEFT Swipe]` appearing?
  - NO → Swipe detected but movement too small
    - Increase swipe distance to >20px
  - YES → Check next step

- **Check 3**: Is `[Month Updated]` appearing?
  - NO → State update not happening
    - Restart app
    - Hard refresh (cmd+shift+r)
  - YES → Check next step

- **Check 4**: Is grid changing visually?
  - NO → Render issue
    - Force a refresh by switching tabs
  - YES → Working! Done ✅

### ❌ Snaps Back to February 2026 After Swipe
- **Issue**: Swipe works but month reverts
- **Cause**: State being reset by parent component
- **Check**: Look for `[Month Updated]` appearing twice in quick succession
  - First: Your swipe (e.g., 2026-02 → 2026-01)
  - Second: Snap-back (2026-01 → 2026-02)
- **Fix**: 
  - Likely a parent component re-rendering
  - Check if AppProvider is updating unnecessarily
  - May need to add memoization to parent

### ❌ Card Detail View Opens During Swipe
- **Issue**: Swipe triggers card press instead of month change
- **Cause**: Gesture handler not having priority
- **Check**: Is detail view opening ALWAYS or just sometimes?
  - Always → Gesture completely broken
  - Sometimes → Timing issue with delayPressIn
- **Fix**: 
  - Try longer swipe (cleaner gesture)
  - Verify delayPressIn={150} is set on TouchableOpacity
  - Check if multiple PanResponders are active

### ❌ Swipe Lags Behind Visual Scroll
- **Issue**: You swipe but grid doesn't update immediately
- **Cause**: ScrollView auto-scroll delay too long
- **Check**: Is there a visual scroll happening?
  - YES → ScrollView is scrolling (should be disabled)
    - Check `scrollEnabled={false}` is set on ScrollView
  - NO → Check render performance
- **Fix**: 
  - Reduce autoScroll timeout from 100ms to 50ms
  - Profile app for slow renders

---

## Commit Checklist

Before marking as complete:
- [ ] All 8 tests pass
- [ ] Console shows expected debug logs
- [ ] No red errors in dev console
- [ ] No orange warnings about state updates
- [ ] Swipes work for all 12 months (March 2025 - Feb 2026)
- [ ] No data loss or corruption
- [ ] Card press still works
- [ ] App performance is smooth (<20ms swipe response)

---

## One-Line Summary

**Swipe now works because**: Gesture handler moved to inner view (priority), month state made authoritative (no resets), and refs synced immediately (no stale closures).

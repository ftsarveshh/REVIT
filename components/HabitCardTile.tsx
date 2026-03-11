import React, { useMemo, useCallback, useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, PanResponder, Animated } from 'react-native';
import CompletionCell from './CompletionCell';
import { THEME_CONFIG, Habit } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import { MaterialIcons } from '@expo/vector-icons';
import {
  initializeMonthNavigation,
  navigateMonth,
  getDatesInMonth,
  formatMonth,
  isAtBoundary,
  getCurrentMonth,
  MonthNavigationState,
  clampMonth,
  getMonthGrid,
} from '@/utilities/monthNavigationUtils';
import { getMonthCacheManager, getPreloadQueue } from '@/utilities/monthCacheManager';

interface HabitCardTileProps {
  habit: Habit;
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  onDayPress: (habitId: string, date: string) => void;
  onPress: (habit: Habit) => void;
  onEdit?: (habit: Habit) => void;
  onDelete?: (habitId: string) => void;
  gridShape?: 'rounded_square' | 'circle';
}

const MINI_GRID_ROWS = 6;
const MINI_GRID_COLS = 7;
const MINI_GRID_DAYS = MINI_GRID_ROWS * MINI_GRID_COLS; // 42 days
const MINI_CELL_SIZE = 11;
const CELL_MARGIN = 1.5;

// Swipe detection thresholds
const SWIPE_THRESHOLD = 20; // pixels
const SWIPE_VELOCITY_THRESHOLD = 0.5; // pixels per millisecond

const HabitCardTile = ({ habit, habitLogsMap, theme, onDayPress, onPress, onEdit, onDelete, gridShape = 'rounded_square' }: HabitCardTileProps) => {
  const { showConfirm } = useAlert();
  // Get today's date string using local date components to avoid timezone conversion
  const todayDate = new Date();
  const today = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
  const todayLog = habitLogsMap.get(`${habit.id}|${today}`);
  const isTodayCompleted = !!todayLog?.completed;
  const scrollViewRef = useRef<ScrollView>(null);

  // ⚠️ CRITICAL FIX: Use authoritativeMonth as single source of truth for month cursor
  // This prevents state resets and ensures swipes persist across renders
  const [authoritativeMonth, setAuthoritativeMonth] = useState<string>(() => 
    getCurrentMonth()
  );

  // Recalculate bounds on EVERY render to stay current with real date
  const monthNavState = useMemo<MonthNavigationState>(() => {
    return initializeMonthNavigation();
  }, []);

  // Keep authoritative month in bounds at all times
  const displayedMonth = useMemo(() => {
    return clampMonth(authoritativeMonth, monthNavState.minMonth, monthNavState.maxMonth);
  }, [authoritativeMonth, monthNavState]);

  // ✨ ANIMATION: Smooth directional transition for month changes
  const prevMonthRef = useRef<string>(displayedMonth);
  const animatedTranslateX = useRef(new Animated.Value(0)).current;
  const animatedOpacity = useRef(new Animated.Value(1)).current;

  // Detect swipe direction and animate accordingly
  useEffect(() => {
    const prevMonth = prevMonthRef.current;
    
    // Only animate if month actually changed
    if (displayedMonth !== prevMonth) {
      // Determine direction: comparing month strings
      // If displayedMonth < prevMonth → going backward (right swipe)
      // If displayedMonth > prevMonth → going forward (left swipe)
      const isGoingBackward = displayedMonth < prevMonth;
      
      // ⚡ OPTIMIZED: Faster animation for snappier feel
      const ANIMATION_DURATION = 200; // Reduced from 300ms for faster response
      const SLIDE_DISTANCE = 40; // Reduced from 80px for quicker transitions
      
      // Reset animations to starting position
      animatedTranslateX.setValue(isGoingBackward ? SLIDE_DISTANCE : -SLIDE_DISTANCE);
      animatedOpacity.setValue(0.85);
      
      // Animate to final position (center) with fade-in
      Animated.parallel([
        Animated.timing(animatedTranslateX, {
          toValue: 0,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(animatedOpacity, {
          toValue: 1,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
      ]).start();
      
      // Update previous month ref for next animation
      prevMonthRef.current = displayedMonth;
    }
  }, [displayedMonth, animatedTranslateX, animatedOpacity]);

  // Optimized callback for tick interaction - memoized to prevent child re-renders
  const handleTodayTick = useCallback(() => {
    onDayPress(habit.id, today);
  }, [habit.id, onDayPress, today]);



  // Use refs to avoid stale closures in gesture handler
  const authoritativeMonthRef = useRef<string>(authoritativeMonth);
  const monthNavStateRef = useRef<MonthNavigationState>(monthNavState);

  // Keep refs in sync with state
  useEffect(() => {
    authoritativeMonthRef.current = authoritativeMonth;
  }, [authoritativeMonth]);

  useEffect(() => {
    monthNavStateRef.current = monthNavState;
  }, [monthNavState]);

  // ⚠️ CRITICAL FIX: Create panResponder fresh on each render to capture current refs
  // This ensures swipe handler always uses the current month and bounds
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, { dx }) => Math.abs(dx) > 5,
      onPanResponderRelease: (evt, { dx, vx }) => {
        // Only process swipe if movement exceeds threshold
        if (Math.abs(dx) < SWIPE_THRESHOLD) {
          return;
        }

        // Determine swipe direction using refs
        // RIGHT swipe (dx > 0) = older month, LEFT swipe (dx < 0) = newer month
        const currentMonth = authoritativeMonthRef.current;
        const state = monthNavStateRef.current;
        let newMonth = currentMonth;

        if (dx > SWIPE_THRESHOLD) {
          // RIGHT swipe: go to previous (older) month
          newMonth = navigateMonth(currentMonth, -1, state);
        } else if (dx < -SWIPE_THRESHOLD) {
          // LEFT swipe: go to next (more recent) month
          newMonth = navigateMonth(currentMonth, 1, state);
        }

        // Update authoritative month - this is the ONLY source of truth
        if (newMonth !== currentMonth) {
          setAuthoritativeMonth(newMonth);
        }
      },
    })
  ).current;

  // Get dates for the displayed month
  const monthDates = useMemo(() => {
    return getDatesInMonth(displayedMonth);
  }, [displayedMonth]);

  // Build grid data for displayed month with proper week/weekday structure
  const miniGrid = useMemo(() => {
    // Get the properly structured month grid (weeks × weekdays)
    const monthGrid = getMonthGrid(displayedMonth);
    
    // Flatten to 1D array for easier mapping to completion data
    const flatCells = monthGrid.flat();
    
    // Pad to exactly MINI_GRID_DAYS cells to maintain consistent grid
    while (flatCells.length < MINI_GRID_DAYS) {
      flatCells.push({ date: null, isCurrentMonth: false });
    }
    
    return flatCells.slice(0, MINI_GRID_DAYS).map((gridCell) => {
      const dateStr = gridCell.date;
      if (!dateStr) {
        // Empty cell (leading/trailing padding)
        return {
          date: null,
          completed: false,
          isToday: false,
        };
      }
      
      const log = habitLogsMap.get(`${habit.id}|${dateStr}`);
      return {
        date: dateStr,
        completed: !!log?.completed,
        isToday: dateStr === today,
      };
    });
  }, [displayedMonth, habitLogsMap, habit.id, today]);

  // 5 rows × 7 columns
  const gridMatrix = useMemo(() => {
    return Array.from({ length: MINI_GRID_ROWS }, (_, rowIdx) =>
      miniGrid.slice(rowIdx * MINI_GRID_COLS, (rowIdx + 1) * MINI_GRID_COLS)
    );
  }, [miniGrid]);

  // Auto-scroll to show today's or month's rightmost data on the right edge
  useEffect(() => {
    if (scrollViewRef.current) {
      // ⚡ OPTIMIZED: Use requestAnimationFrame instead of setTimeout
      const frameId = requestAnimationFrame(() => {
        scrollViewRef.current?.scrollToEnd({ animated: false });
      });
      return () => cancelAnimationFrame(frameId);
    }
  }, [displayedMonth]);

  // Preload adjacent months for smooth swipe experience
  useEffect(() => {
    const preloadQueue = getPreloadQueue();
    const cacheManager = getMonthCacheManager();

    // Queue adjacent months for preloading (low priority)
    const nextMonth = navigateMonth(displayedMonth, 1, monthNavState);
    const prevMonth = navigateMonth(displayedMonth, -1, monthNavState);

    // Only preload if not already cached
    if (!cacheManager.getMonthCache(nextMonth)) {
      preloadQueue.enqueue(nextMonth, 'low');
    }
    if (!cacheManager.getMonthCache(prevMonth)) {
      preloadQueue.enqueue(prevMonth, 'low');
    }
  }, [displayedMonth, monthNavState]);

  const { isAtMin, isAtMax } = isAtBoundary(displayedMonth, monthNavState);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}
      onPress={() => onPress(habit)}
      activeOpacity={0.85}
      delayPressIn={0}
    >
      <View style={styles.headerRow}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleTodayTick}
          style={[
            styles.iconBox,
            {
              backgroundColor: isTodayCompleted ? habit.color : habit.color,
              alignItems: 'center',
              justifyContent: 'center',
            },
          ]}
        >
          {isTodayCompleted ? (
            <MaterialIcons name="check" size={20} color="#fff" />
          ) : (
            <MaterialIcons name={(habit.icon || 'star') as any} size={18} color="#fff" />
          )}
        </TouchableOpacity>
        <View style={styles.infoCol}>
          <Text style={[styles.title, { color: theme.text }]}>{habit.title}</Text>
          <Text style={[styles.streak, { color: theme.secondaryText }]}>🔥 {habit.streak}</Text>
        </View>
      </View>
      {/* ⚠️ CRITICAL FIX: Attach panResponder directly to grid container for swipe priority */}
      {/* This ensures horizontal swipe gestures are processed before TouchableOpacity press */}
      <View
        {...panResponder.panHandlers}
        style={{ flex: 1 }}
      >
        {/* Right-aligned scrollable grid - current day always visible on right edge */}
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          style={styles.gridScrollView}
          scrollEnabled={false}
        >
        <View style={styles.miniGridMatrix}>
          {/* ✨ ANIMATION: Animated grid with directional slide and fade */}
          <Animated.View
            style={[
              { flex: 1, alignItems: 'center', justifyContent: 'center' },
              {
                transform: [{ translateX: animatedTranslateX }],
                opacity: animatedOpacity,
              },
            ]}
          >
            {gridMatrix.map((row, rowIdx) => (
              <View key={rowIdx} style={styles.miniGridRow}>
                {row.map((cell, colIdx) => (
                  cell.date ? (
                    <CompletionCell
                      key={cell.date}
                      completed={cell.completed}
                      isToday={cell.isToday}
                      size={MINI_CELL_SIZE}
                      color={habit.color}
                      style={{ margin: CELL_MARGIN }}
                      shape={gridShape}
                    />
                  ) : (
                    <View key={`empty-${rowIdx}-${colIdx}`} style={{ width: MINI_CELL_SIZE + CELL_MARGIN * 2, height: MINI_CELL_SIZE + CELL_MARGIN * 2 }} />
                  )
                ))}
              </View>
            ))}
          </Animated.View>
        </View>
      </ScrollView>
      </View>
    </TouchableOpacity>
  );
};

// Custom memo comparison for performance optimization
// ⚡ OPTIMIZED: Direct reference check for habitLogsMap + streak validation
const arePropsEqual = (prevProps: HabitCardTileProps, nextProps: HabitCardTileProps): boolean => {
  // 1. Same habit ID = same card instance, check details
  if (prevProps.habit.id !== nextProps.habit.id) return false;
  
  // 2. Critical habit fields
  if (
    prevProps.habit.title !== nextProps.habit.title ||
    prevProps.habit.icon !== nextProps.habit.icon ||
    prevProps.habit.color !== nextProps.habit.color ||
    prevProps.habit.streak !== nextProps.habit.streak
  ) return false;

  // 3. Theme change triggers full re-render
  if (prevProps.theme !== nextProps.theme || prevProps.gridShape !== nextProps.gridShape) {
    return false;
  }

  // 4. ⚡ CRITICAL: Only re-render if habitLogsMap reference changed
  // This is now O(1) because reference equality is instant
  // The parent HabitGrid should NOT create new Maps on every render
  if (prevProps.habitLogsMap !== nextProps.habitLogsMap) {
    return false;
  }

  // 5. Callbacks rarely change but check if they do
  if (prevProps.onDayPress !== nextProps.onDayPress) return false;
  if (prevProps.onPress !== nextProps.onPress) return false;

  return true;
};

const MemoizedHabitCardTile = React.memo(HabitCardTile, arePropsEqual);

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 0.8,
    margin: 4,
    padding: 9,
    width: 108,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  iconBox: {
    width: 26,
    height: 26,
    borderRadius: 7,
    marginRight: 6,
  },
  infoCol: {
    flex: 1,
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 1,
  },
  streak: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  month: {
    fontSize: 10,
    fontWeight: '400',
  },
  gridScrollView: {
    marginHorizontal: -9,
    paddingHorizontal: 9,
  },
  miniGridMatrix: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: MINI_GRID_ROWS * (MINI_CELL_SIZE + CELL_MARGIN * 2),
  },
  miniGridRow: {
    flexDirection: 'row',
    marginBottom: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default MemoizedHabitCardTile;

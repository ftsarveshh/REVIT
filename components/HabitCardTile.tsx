import React, { useMemo, useCallback, useRef, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, PanResponder, Animated, Modal } from 'react-native';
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

const MINI_GRID_ROWS = 5;
const MINI_GRID_COLS = 7;
const MINI_GRID_DAYS = MINI_GRID_ROWS * MINI_GRID_COLS; // 35 days
const MINI_CELL_SIZE = 11;
const CELL_MARGIN = 1.5;

// Swipe detection thresholds
const SWIPE_THRESHOLD = 20; // pixels
const SWIPE_VELOCITY_THRESHOLD = 0.5; // pixels per millisecond

const HabitCardTile = React.memo(({ habit, habitLogsMap, theme, onDayPress, onPress, onEdit, onDelete, gridShape = 'rounded_square' }: HabitCardTileProps) => {
  const { showConfirm } = useAlert();
  // Get today's date string
  const today = new Date().toISOString().split('T')[0];
  const todayLog = habitLogsMap.get(`${habit.id}|${today}`);
  const isTodayCompleted = !!todayLog?.completed;
  const scrollViewRef = useRef<ScrollView>(null);
  const [showMenu, setShowMenu] = useState(false);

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
      
      // Animation configuration
      const ANIMATION_DURATION = 300; // milliseconds
      const SLIDE_DISTANCE = 80; // pixels of translation
      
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

  const handleMenuEdit = useCallback(() => {
    setShowMenu(false);
    if (onEdit) {
      onEdit(habit);
    }
  }, [habit, onEdit]);

  const handleMenuDelete = useCallback(() => {
    setShowMenu(false);
    showConfirm(
      'Delete Habit',
      `Are you sure you want to delete "${habit.title}"? This action cannot be undone.`,
      () => {
        if (onDelete) {
          onDelete(habit.id);
        }
      }
    );
  }, [habit, onDelete, showConfirm]);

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

  // Build grid data for displayed month
  const miniGrid = useMemo(() => {
    // Get the last 35 days, but starting from the selected month if possible
    const dates: string[] = [];
    const currentMonthDates = getDatesInMonth(displayedMonth);

    if (currentMonthDates.length >= MINI_GRID_DAYS) {
      // Month has enough days, take the last 35
      dates.push(...currentMonthDates.slice(-MINI_GRID_DAYS));
    } else {
      // Month has fewer than 35 days, pad with previous month
      const neededDays = MINI_GRID_DAYS - currentMonthDates.length;
      const [yearStr, monthStr] = displayedMonth.split('-').map(Number);
      const prevDate = new Date(yearStr, monthStr - 2, 1); // Previous month
      const prevYear = prevDate.getFullYear();
      const prevMonth = String(prevDate.getMonth() + 1).padStart(2, '0');
      const prevMonthStr = `${prevYear}-${prevMonth}`;
      const prevMonthDates = getDatesInMonth(prevMonthStr);

      // Take the last `neededDays` from previous month
      dates.push(...prevMonthDates.slice(-neededDays));
      dates.push(...currentMonthDates);
    }

    return dates.map((dateStr) => {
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
      // Scroll to the end to show today (rightmost column)
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: false });
      }, 100);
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
      delayPressIn={150}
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
            <MaterialIcons name={habit.icon as any} size={18} color="#fff" />
          )}
        </TouchableOpacity>
        <View style={styles.infoCol}>
          <Text style={[styles.title, { color: theme.text }]}>{habit.title}</Text>
          <Text style={[styles.month, { color: theme.secondaryText }]}>
            {formatMonth(displayedMonth)}
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.menuButton,
            { backgroundColor: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.15)', borderWidth: 1 }
          ]}
          onPress={() => setShowMenu(true)}
          activeOpacity={0.7}
        >
          <MaterialIcons name="edit" size={14} color={theme.secondaryText} />
        </TouchableOpacity>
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
                {row.map((cell) => (
                  <CompletionCell
                    key={cell.date}
                    completed={cell.completed}
                    isToday={cell.isToday}
                    size={MINI_CELL_SIZE}
                    color={habit.color}
                    style={{ margin: CELL_MARGIN }}
                    shape={gridShape}
                  />
                ))}
              </View>
            ))}
          </Animated.View>
        </View>
      </ScrollView>
      </View>

      {/* Menu Modal */}
      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
        >
          <View
            style={[
              styles.menuModal,
              { backgroundColor: theme.secondaryBackground, borderColor: theme.border }
            ]}
            onStartShouldSetResponder={() => true}
          >
            <TouchableOpacity
              style={[styles.menuItem, { borderBottomColor: theme.border }]}
              onPress={handleMenuEdit}
              activeOpacity={0.7}
            >
              <MaterialIcons name="edit" size={18} color={theme.accent} />
              <Text style={[styles.menuItemText, { color: theme.text }]}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleMenuDelete}
              activeOpacity={0.7}
            >
              <MaterialIcons name="delete" size={18} color="#FF6B6B" />
              <Text style={[styles.menuItemText, { color: '#FF6B6B' }]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </TouchableOpacity>
  );
});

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
  menuButton: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuModal: {
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    minWidth: 150,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  menuItemText: {
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 10,
  },
});

export default HabitCardTile;

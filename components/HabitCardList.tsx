
import React, { useMemo, useState, useRef, useCallback, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, PanResponder, Modal } from 'react-native';
import CompletionCell from './CompletionCell';
import { THEME_CONFIG, Habit } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import { MaterialIcons } from '@expo/vector-icons';

interface HabitCardListProps {
  habit: Habit;
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  onDayPress: (habitId: string, date: string) => void;
  onPress: (habit: Habit) => void;
  onEdit?: (habit: Habit) => void;
  onDelete?: (habitId: string) => void;
  gridShape?: 'rounded_square' | 'circle';
}

// FULL YEAR OPTIMIZATION: Show 364 days (7 rows × 52 columns)
// Complete year-view habit tracking with horizontal swipe navigation
const GRID_ROWS = 7;
const GRID_COLS = 52; // 52 weeks (full year)
const GRID_DAYS = GRID_ROWS * GRID_COLS; // 364 days

// Circle sizing matched to Option 2 (HabitCardTile)
const CELL_SIZE = 11; // Exact match to MINI_CELL_SIZE in HabitCardTile
const CELL_MARGIN = 2; // Matched spacing

const HabitCardList = React.memo(function HabitCardList({ habit, habitLogsMap, theme, onDayPress, onPress, onEdit, onDelete, gridShape = 'rounded_square' }: HabitCardListProps) {
  const { showConfirm } = useAlert();
  const [scrollOffset, setScrollOffset] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Get today's date string using local date components to avoid timezone conversion
  const todayDate = new Date();
  const today = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
  const todayLog = habitLogsMap.get(`${habit.id}|${today}`);
  const isTodayCompleted = !!todayLog?.completed;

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

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt, { dx }) => Math.abs(dx) > 5,
      onPanResponderRelease: (evt, { dx }) => {
        if (dx > 20) {
          // Swipe right: show older data (scroll left)
          const newOffset = Math.max(0, scrollOffset - 300);
          scrollViewRef.current?.scrollTo({ x: newOffset, animated: true });
          setScrollOffset(newOffset);
        } else if (dx < -20) {
          // Swipe left: show more recent data (scroll right)
          const maxOffset = (GRID_COLS - 1) * (CELL_SIZE + CELL_MARGIN * 2);
          const newOffset = Math.min(maxOffset, scrollOffset + 300);
          scrollViewRef.current?.scrollTo({ x: newOffset, animated: true });
          setScrollOffset(newOffset);
        }
      },
    })
  ).current;

  // Build grid with structured weekly layout (Mon-Sun rows, week columns)
  // Keys: today's weekday determines row position; weeks go left (old) to right (new)
  // Monday=row 0, Sunday=row 6
  const gridMatrix = useMemo(() => {
    const today = new Date();
    // Use local date components to avoid timezone conversion issues
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    // Convert JS getDay (0=Sun, 6=Sat) to Monday-first (0=Mon, 6=Sun)
    const todayWeekday = today.getDay() === 0 ? 6 : today.getDay() - 1;
    
    // Initialize 7 rows × 52 columns matrix
    const matrix: Array<Array<{ date: string; completed: boolean; isToday: boolean }>> = 
      Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null));
    
    // Populate grid by week offset (column) and weekday (row)
    for (let weekOffset = 0; weekOffset < GRID_COLS; weekOffset++) {
      for (let weekday = 0; weekday < GRID_ROWS; weekday++) {
        // Calculate days back: weekOffset weeks + (todayWeekday - weekday) days
        const daysBack = weekOffset * 7 + (todayWeekday - weekday);
        const date = new Date(today);
        date.setDate(date.getDate() - daysBack);
        // Use local date components to avoid timezone conversion issues
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        
        // Look up completion status
        const log = habitLogsMap.get(`${habit.id}|${dateStr}`);
        
        // Place in reverse column order: week 0 (oldest) on left, week 51 (current) on right
        const colIdx = GRID_COLS - 1 - weekOffset;
        matrix[weekday][colIdx] = {
          date: dateStr,
          completed: !!log?.completed,
          isToday: dateStr === todayStr,
        };
      }
    }
    
    return matrix;
  }, [habit.id, habitLogsMap]);

  // Auto-scroll to right edge on mount and when grid changes to show most recent day
  useLayoutEffect(() => {
    if (scrollViewRef.current && gridMatrix.length > 0) {
      // Use requestAnimationFrame for better performance timing
      const frameId = requestAnimationFrame(() => {
        scrollViewRef.current?.scrollToEnd({ animated: false });
      });
      return () => cancelAnimationFrame(frameId);
    }
  }, [gridMatrix]);

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border, paddingBottom: 0 }]}
      onPress={() => onPress(habit)}
      activeOpacity={0.85}
      {...panResponder.panHandlers}
    >
      <View style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor: habit.color, alignItems: 'center', justifyContent: 'center' }]}> 
          <MaterialIcons name={(habit.icon || 'star') as any} size={22} color="#fff" />
        </View>
        <View style={styles.infoCol}>
          <Text style={[styles.title, { color: theme.text }]}>{habit.title}</Text>
          <Text style={[styles.streak, { color: theme.secondaryText }]}>🔥 {habit.streak} day streak</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.tickButton,
            { backgroundColor: isTodayCompleted ? habit.color : 'rgba(255,255,255,0.06)', borderColor: isTodayCompleted ? habit.color : 'rgba(255,255,255,0.15)' }
          ]}
          onPress={handleTodayTick}
          activeOpacity={0.7}
        >
          <MaterialIcons name={isTodayCompleted ? 'check' : 'check'} size={16} color={isTodayCompleted ? '#fff' : theme.secondaryText} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.menuButton,
            { backgroundColor: habit.color + '40', borderColor: habit.color, borderWidth: 1.5 }
          ]}
          onPress={() => setShowMenu(true)}
          activeOpacity={0.7}
        >
          <MaterialIcons name="edit" size={18} color={habit.color} />
        </TouchableOpacity>
      </View>
      <View style={styles.gridWrapper}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={32}
          onScroll={(e) => setScrollOffset(e.nativeEvent.contentOffset.x)}
          scrollEnabled={true}
          style={{ flex: 1 }}
        >
          <View style={styles.gridContainer}>
            {gridMatrix[0] && gridMatrix[0].map((_, colIdx) => (
              <View key={colIdx} style={styles.columnContainer}>
                {Array.from({ length: GRID_ROWS }).map((_, rowIdx) => {
                  const cell = gridMatrix[rowIdx]?.[colIdx];
                  return cell ? (
                    <CompletionCell
                      key={cell.date}
                      completed={cell.completed}
                      isToday={cell.isToday}
                      size={CELL_SIZE}
                      color={habit.color}
                      style={{ margin: CELL_MARGIN }}
                      shape={gridShape}
                    />
                  ) : null;
                })}
              </View>
            ))}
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
              <MaterialIcons name="edit" size={20} color={theme.accent} />
              <Text style={[styles.menuItemText, { color: theme.text }]}>Edit Habit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={handleMenuDelete}
              activeOpacity={0.7}
            >
              <MaterialIcons name="delete" size={20} color="#FF6B6B" />
              <Text style={[styles.menuItemText, { color: '#FF6B6B' }]}>Remove Habit</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
    padding: 16,
    paddingBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    marginRight: 12,
  },
  infoCol: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  streak: {
    fontSize: 13,
    fontWeight: '500',
  },
  gridWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    height: GRID_ROWS * (CELL_SIZE + CELL_MARGIN * 2) + 8,
    paddingVertical: 4,
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  gridContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16,
  },
  columnContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  menuButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuModal: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    minWidth: 180,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 12,
  },
});

export default React.memo(HabitCardList, (prevProps, nextProps) => {
  // Custom memo comparison for performance optimization
  // ⚡ Only re-render if essential props actually change
  
  // 1. Same habit = same card
  if (prevProps.habit.id !== nextProps.habit.id) return false;
  
  // 2. Critical habit fields
  if (
    prevProps.habit.title !== nextProps.habit.title ||
    prevProps.habit.color !== nextProps.habit.color ||
    prevProps.habit.icon !== nextProps.habit.icon ||
    prevProps.habit.streak !== nextProps.habit.streak
  ) return false;

  // 3. Theme change requires re-render
  if (prevProps.theme !== nextProps.theme || prevProps.gridShape !== nextProps.gridShape) {
    return false;
  }

  // 4. ⚡ CRITICAL FIX: Reference equality check is O(1)
  // Parent should NOT create new Maps on every render
  // If reference same = data is same
  if (prevProps.habitLogsMap !== nextProps.habitLogsMap) {
    return false;
  }

  // 5. Callback reference changes
  if (prevProps.onDayPress !== nextProps.onDayPress) return false;
  if (prevProps.onPress !== nextProps.onPress) return false;
  if (prevProps.onEdit !== nextProps.onEdit) return false;
  if (prevProps.onDelete !== nextProps.onDelete) return false;

  // No significant changes
  return true;
});

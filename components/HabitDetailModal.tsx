import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Pressable,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
  ScrollView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { X, Flame, Calendar as CalendarIcon, ChevronLeft, ChevronRight, Activity } from 'lucide-react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { THEME_CONFIG, Habit } from '@/providers/AppProvider';
import { useAlert } from '@/providers/AlertProvider';
import { getMonthName, getDaysInMonth, getTodayDate } from '@/utilities/dateUtils';

interface HabitDetailModalProps {
  visible: boolean;
  habit: Habit | null;
  habitLogsMap: Map<string, any>;
  theme: typeof THEME_CONFIG['dark'];
  onClose: () => void;
  onDayPress: (habitId: string, date: string) => void;
  onEdit?: (habit: Habit) => void;
  onDelete?: (habitId: string) => void;
}

const { height: screenHeight } = Dimensions.get('window');

// CompressedHeatmapGrid: 52 columns × 7 rows (364 days = 52 weeks)
// Layout: LEFT = Oldest, RIGHT = TODAY (Feb 2026)
// Rolling 52-week window: New week added on Monday at 12 AM, oldest week removed
const CompressedHeatmapGrid = React.memo(function CompressedHeatmapGrid({ habitId, habitLogsMap, habitColor, onWeekOffsetChange }: any) {
  const today = new Date();
  const todayDate = getTodayDate();
  const gridScrollRef = useRef<ScrollView>(null);
  const monthScrollRef = useRef<ScrollView>(null);
  const [weekOffset, setWeekOffset] = useState(0); // Track how many weeks to offset
  const lastMondayDateRef = useRef<string>(''); // Store last Monday date as string YYYY-MM-DD
  
  // Determine if today is Monday and calculate week offset accordingly
  useEffect(() => {
    const calculateMondayOffset = () => {
      const now = new Date();
      const dayOfWeek = now.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
      
      // Calculate the Monday of the current week (most recent Monday including today)
      const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Distance to most recent Monday
      const currentMonday = new Date(now);
      currentMonday.setDate(currentMonday.getDate() - daysFromMonday);
      currentMonday.setHours(0, 0, 0, 0);
      
      // Format Monday date as string for comparison
      const mondayStr = `${currentMonday.getFullYear()}-${String(currentMonday.getMonth() + 1).padStart(2, '0')}-${String(currentMonday.getDate()).padStart(2, '0')}`;
      
      // Check if we've transitioned to a new Monday since last check
      if (lastMondayDateRef.current && lastMondayDateRef.current !== mondayStr) {
        // New Monday detected - increment offset to shift window forward (add new column right, remove oldest left)
        setWeekOffset(prev => {
          const newOffset = prev + 1;
          onWeekOffsetChange?.(newOffset);
          return newOffset;
        });
      }
      
      // Always update the current Monday reference
      lastMondayDateRef.current = mondayStr;
    };
    
    calculateMondayOffset();
    
    // Set up check for next 00:05 AM (5 minutes after midnight) to catch Monday transitions
    const now = new Date();
    const nextCheck = new Date(now);
    nextCheck.setDate(nextCheck.getDate() + 1);
    nextCheck.setHours(0, 5, 0, 0); // Schedule for 00:05 AM
    const timeUntilNextCheck = nextCheck.getTime() - now.getTime();
    
    const timeout = setTimeout(calculateMondayOffset, timeUntilNextCheck);
    return () => clearTimeout(timeout);
  }, [onWeekOffsetChange]);

  // Generate 52 columns of 7-day cells (364 days total = 52 weeks)
  // Layout: LEFT = Oldest weeks, RIGHT = Current week (contains today)
  // Sliding window: Every Monday, rightmost column updates to new week, leftmost is removed
  const gridData: any[][] = Array(7).fill(null).map(() => []);
  const monthData: { label: string; startCol: number; endCol: number }[] = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  // ⭐ CRITICAL FIX: Calculate Monday of CURRENT WEEK (ensures rightmost column is always this week)
  let currentWeekMonday = new Date(today);
  const dayOfWeekForCurrentWeek = currentWeekMonday.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const daysFromMondayForCurrentWeek = dayOfWeekForCurrentWeek === 0 ? 6 : dayOfWeekForCurrentWeek - 1; // Distance to most recent Monday
  currentWeekMonday.setDate(currentWeekMonday.getDate() - daysFromMondayForCurrentWeek);
  currentWeekMonday.setHours(0, 0, 0, 0);
  
  // Calculate Monday of the FIRST WEEK (51 weeks before current week)
  // This creates a sliding window of exactly 52 weeks ending with the current week
  let gridStartMonday = new Date(currentWeekMonday);
  gridStartMonday.setDate(gridStartMonday.getDate() - (51 * 7 - weekOffset * 7)); // Shift window forward as weekOffset increases
  gridStartMonday.setHours(0, 0, 0, 0);

  let currentDate = new Date(gridStartMonday);
  
  let previousMonth = -1;
  let previousYear = -1;
  let monthStartCol = 0;
  
  // Render exactly 52 weeks (columns) with 7 days (rows) each
  for (let col = 0; col < 52; col++) {
    // Check month at START of column (Monday of this week)
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    // If month/year changed from previous column, save previous month and start new one
    if ((currentMonth !== previousMonth || currentYear !== previousYear) && previousMonth !== -1) {
      monthData.push({ 
        label: monthNames[previousMonth], 
        startCol: monthStartCol, 
        endCol: col 
      });
      monthStartCol = col + 1; // Shift month label to 2nd column for better UI
    }
    
    previousMonth = currentMonth;
    previousYear = currentYear;
    
    for (let row = 0; row < 7; row++) {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
      const log = habitLogsMap.get(`${habitId}|${dateStr}`);
      
      gridData[row].push({
        dateStr,
        isCompleted: !!log?.completed,
        isFuture: dateStr > todayDate,
        isToday: dateStr === todayDate,
        dayOfWeek: currentDate.getDay(),
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }
  
  // Add the last month (rightmost columns)
  if (previousMonth !== -1) {
    monthData.push({ 
      label: monthNames[previousMonth], 
      startCol: monthStartCol, 
      endCol: 52 
    });
  }

  // ⭐ CRITICAL FIX: Auto-scroll to TODAY (rightmost) on mount and when week offset changes
  // This ensures the current week is always visible on the right side
  useEffect(() => {
    // ⚡ OPTIMIZED: Use requestAnimationFrame instead of setTimeout for instant feedback
    const frameId = requestAnimationFrame(() => {
      if (gridScrollRef.current) {
        // Scroll grid to the end to show current week (rightmost column) on the right
        // This must happen after render to ensure scroll container dimensions are ready
        gridScrollRef.current.scrollToEnd({ animated: false });
      }
      if (monthScrollRef.current) {
        // Also scroll month labels to match the grid scroll position
        monthScrollRef.current.scrollToEnd({ animated: false });
      }
    });
    return () => cancelAnimationFrame(frameId);
  }, [weekOffset]); // Re-run when weekOffset changes (every Monday)

  // Sync month labels scroll with grid scroll
  const handleGridScroll = useCallback((event: any) => {
    if (monthScrollRef.current) {
      const offset = event.nativeEvent.contentOffset.x;
      monthScrollRef.current.scrollTo({ x: offset, animated: false });
    }
  }, []);

  return (
    <View style={styles.heatmapContainer}>
      {/* Month Labels Row - Scrollable to stay aligned with grid */}
      <View style={styles.monthLabelsRowContainer}>
        <View style={styles.monthLabelsPlaceholder} />
        <ScrollView
          ref={monthScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEnabled={true}
          scrollEventThrottle={1}
          pointerEvents="none"
          style={styles.monthLabelsScroll}
        >
          <View style={styles.monthLabelsRow}>
            {monthData.map((month, idx) => {
              const colWidth = (month.endCol - month.startCol) * 12.5; // 11px cell + 1.5px gap
              return (
                <View key={idx} style={{ width: Math.max(45, colWidth), justifyContent: 'center', alignItems: 'center', paddingHorizontal: 2 }}>
                  <Text style={styles.monthLabel}>{month.label}</Text>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {/* Grid - Weekdays + Scrollable Heatmap - ISOLATED HORIZONTAL SCROLL */}
      <View style={styles.heatmapGridWrapper}>
        <View style={styles.weekdayLabelsColumn}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <Text key={d} style={styles.weekdayLabel}>{d}</Text>
          ))}
        </View>

        <ScrollView
          ref={gridScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={1}
          decelerationRate="fast"
          nestedScrollEnabled={false}
          scrollEnabled={true}
          style={styles.heatmapGridContentScroll}
          pointerEvents="auto"
          onScroll={handleGridScroll}
        >
          <View style={styles.heatmapGridContent}>
            {gridData.map((row, dayIdx) => (
              <View key={`row-${dayIdx}`} style={styles.heatmapRow}>
                {row.map((cell: any, cellIdx: number) => (
                  <View
                    key={`${dayIdx}-${cellIdx}`}
                    style={[
                      styles.heatmapCell,
                      {
                        backgroundColor: cell.isCompleted && !cell.isFuture ? habitColor : cell.isToday ? '#2a3f5f' : '#1f2228',
                        opacity: cell.isFuture ? 0.4 : 1,
                        borderWidth: cell.isToday ? 1.5 : 0,
                        borderColor: cell.isToday ? habitColor : 'transparent',
                      },
                    ]}
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
});

// CompactCalendarGrid: 6-week calendar fitting in fixed space
const CompactCalendarGrid = React.memo(function CompactCalendarGrid({ year, month, habitId, habitLogsMap, habitColor, onDayPress }: any) {
  // month is 1-12, convert to 0-11 for getDaysInMonth
  const daysInMonth = getDaysInMonth(month - 1, year);
  const firstDay = new Date(year, month - 1, 1).getDay(); // 0 = Sunday, 6 = Saturday
  // Convert to Monday-based (0 = Monday, 6 = Sunday)
  const firstDayMonday = firstDay === 0 ? 6 : firstDay - 1;
  const weeks = Math.ceil((firstDayMonday + daysInMonth) / 7);

  const cells: (number | null)[] = [];
  // Add empty cells for days before month starts
  for (let i = 0; i < firstDayMonday; i++) cells.push(null);
  // Add all days of the month
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);
  // Pad end with empty cells to complete the grid
  while (cells.length < weeks * 7) cells.push(null);

  const todayDate = getTodayDate();

  return (
    <View style={styles.calendarContainer}>
      <View style={styles.weekdayHeader}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
          <View key={day} style={styles.weekdayCell}>
            <Text style={styles.weekdayText}>{day}</Text>
          </View>
        ))}
      </View>

      {Array.from({ length: weeks }).map((_, weekIdx) => (
        <View key={`week-${weekIdx}`} style={styles.calendarWeekRow}>
          {cells.slice(weekIdx * 7, (weekIdx + 1) * 7).map((day, colIdx) => {
            if (day === null) return <View key={`empty-${weekIdx}-${colIdx}`} style={styles.calendarDateCell} />;

            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const log = habitLogsMap.get(`${habitId}|${dateStr}`);
            const isCompleted = !!log?.completed;
            const isFuture = dateStr > todayDate;
            const isToday = dateStr === todayDate;

            return (
              <TouchableOpacity
                key={`date-${day}`}
                disabled={isFuture}
                onPress={() => onDayPress(habitId, dateStr)}
                style={[styles.calendarDateCell, { backgroundColor: isCompleted && !isFuture ? habitColor : isToday ? '#1a222f' : 'transparent' }]}
              >
                <Text style={[styles.calendarDateText, { color: isFuture ? '#444' : '#fff' }]}>{day}</Text>
                {isToday && <View style={[styles.todayDot, { backgroundColor: isCompleted ? '#fff' : habitColor }]} />}
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
});

// Main HabitDetailModal - Non-scrollable fixed layout
const HabitDetailModal = function HabitDetailModal({ visible, habit, habitLogsMap, theme, onClose, onDayPress, onEdit, onDelete }: HabitDetailModalProps) {
  const { showConfirm } = useAlert();
  const [showMenu, setShowMenu] = useState(false);
  const today = new Date();
  const [displayedYear, setDisplayedYear] = useState(today.getFullYear());
  const [displayedMonth, setDisplayedMonth] = useState(today.getMonth() + 1);
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const handleMenuDelete = useCallback(() => {
    if (habit) {
      showConfirm(
        'Delete Habit',
        `Are you sure you want to delete "${habit.title}"? This action cannot be undone.`,
        () => {
          if (onDelete) {
            onDelete(habit.id);
            onClose();
          }
        }
      );
    }
  }, [habit, onDelete, onClose, showConfirm]);

  const handleMenuEdit = useCallback(() => {
    setShowMenu(false);
    if (onEdit && habit) {
      onEdit(habit);
    }
  }, [habit, onEdit]);

  // Calculate the date range shown in the heatmap based on week offset
  const calculateDisplayMonthFromWeekOffset = useCallback((offset: number) => {
    const now = new Date();
    // Calculate which dates are shown in the heatmap
    const daysBack = 364 - (offset * 7);
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - daysBack);
    
    // Show the end month (which includes today) in the calendar footer
    // This matches the rightmost column of the heatmap
    setDisplayedYear(now.getFullYear());
    setDisplayedMonth(now.getMonth() + 1);
  }, []);

  // Callback when heatmap's week offset changes (e.g., on Monday)
  const handleWeekOffsetChange = useCallback((newOffset: number) => {
    setCurrentWeekOffset(newOffset);
    calculateDisplayMonthFromWeekOffset(newOffset);
  }, [calculateDisplayMonthFromWeekOffset]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false, // Don't respond to swipes at modal level
      onMoveShouldSetPanResponder: () => false,
    })
  ).current;

  const handlePreviousMonth = useCallback(() => {
    setDisplayedMonth((prev) => (prev === 1 ? (setDisplayedYear((y) => y - 1), 12) : prev - 1));
  }, []);

  const handleNextMonth = useCallback(() => {
    setDisplayedMonth((prev) => (prev === 12 ? (setDisplayedYear((y) => y + 1), 1) : prev + 1));
  }, []);

  const calendarPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt: GestureResponderEvent) => {
        // Only activate pan responder in calendar area, not in grid area
        return true;
      },
      onMoveShouldSetPanResponder: (evt: GestureResponderEvent, gestureState: PanResponderGestureState) => {
        const { dx, dy } = gestureState;
        // Only respond to horizontal swipes with sufficient movement
        return Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy);
      },
      onPanResponderRelease: (evt: GestureResponderEvent, gestureState: PanResponderGestureState) => {
        const { dx } = gestureState;
        if (Math.abs(dx) > 40) {
          if (dx > 0) {
            handlePreviousMonth();
          } else {
            handleNextMonth();
          }
        }
      },
    })
  ).current;

  useEffect(() => {
    if (visible) {
      const currentDate = new Date();
      setDisplayedYear(currentDate.getFullYear());
      setDisplayedMonth(currentDate.getMonth() + 1);
    }
  }, [visible]);

  // Guard: Return early if habit is null - AFTER all hooks
  if (!visible || !habit) {
    return (
      <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
        <Pressable style={[styles.backdrop, { backgroundColor: 'rgba(0,0,0,0.35)' }]} onPress={onClose} />
      </Modal>
    );
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: 'rgba(0,0,0,0.35)' }]} onPress={onClose} />

      <View style={styles.modalContainer}>
        <BlurView intensity={24} style={styles.blurBackground}>
          <SafeAreaView style={styles.modalContent}>
            {/* HEADER - Fixed at top */}
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <View style={[styles.iconContainer, { backgroundColor: habit.color }]}>
                  <Activity size={24} color="#fff" strokeWidth={2.5} />
                </View>
                <View style={styles.headerText}>
                  <Text style={styles.headerTitle}>{habit.title}</Text>
                  <Text style={styles.headerDescription}>No Description</Text>
                </View>
              </View>
              {/* Edit/Close icons moved to content area - see calendarSection */}
            </View>

            {/* CONTENT AREA - Scrollable to show all calendar dates */}
            <ScrollView style={styles.contentArea} showsVerticalScrollIndicator={false} scrollEventThrottle={16}>
              {/* HEATMAP */}
              <View style={styles.heatmapSection}>
                <CompressedHeatmapGrid habitId={habit.id} habitLogsMap={habitLogsMap} habitColor={habit.color} onWeekOffsetChange={handleWeekOffsetChange} />
              </View>

              {/* CONTROLS ROW */}
              <View style={styles.controlsRow}>
                <TouchableOpacity style={[styles.pillBtn, styles.flameBtn]} activeOpacity={0.7}>
                  <Flame size={14} color="#ff6b00" fill="#ff6b00" />
                  <Text style={styles.pillBtnText}>{habit.streak}</Text>
                </TouchableOpacity>

                <View style={styles.rightControls}>
                </View>
              </View>

              {/* DIVIDER */}
              <View style={styles.divider} />

              {/* CALENDAR with repositioned icons and isolated pan responder - ONLY RESPONDS TO CALENDAR SWIPES */}
              <View style={styles.calendarSection} {...calendarPanResponder.panHandlers} pointerEvents="auto">
                {/* Edit/Close icons repositioned here - right-aligned above weekday row */}
                <View style={styles.calendarHeaderActions}>
                  <TouchableOpacity onPress={() => setShowMenu(true)} style={[styles.menuBtn, { backgroundColor: '#1f1f22' }]} activeOpacity={0.7}>
                    <MaterialIcons name="edit" size={24} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: '#1f1f22' }]} activeOpacity={0.7}>
                    <X size={20} color="#fff" strokeWidth={2} />
                  </TouchableOpacity>
                </View>
                <CompactCalendarGrid year={displayedYear} month={displayedMonth} habitId={habit.id} habitLogsMap={habitLogsMap} habitColor={habit.color} onDayPress={onDayPress} />
              </View>
            </ScrollView>

            {/* FOOTER NAV - Pinned at bottom */}
            <View style={styles.footerNav}>
              <TouchableOpacity style={[styles.dateDisplay, { borderColor: '#2a2a2d', borderWidth: 1 }]} activeOpacity={0.7}>
                <CalendarIcon size={16} color="#fff" strokeWidth={2} />
                <Text style={styles.dateDisplayText}>{getMonthName(displayedMonth - 1)} {displayedYear}</Text>
              </TouchableOpacity>

              <View style={styles.navArrows}>
                <TouchableOpacity onPress={handlePreviousMonth} style={[styles.arrowBtn, { borderColor: '#2a2a2d', borderWidth: 1 }]} activeOpacity={0.7}>
                  <ChevronLeft size={20} color="#fff" strokeWidth={2} />
                </TouchableOpacity>
                <TouchableOpacity onPress={handleNextMonth} style={[styles.arrowBtn, { borderColor: '#2a2a2d', borderWidth: 1 }]} activeOpacity={0.7}>
                  <ChevronRight size={20} color="#fff" strokeWidth={2} />
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
        </BlurView>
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
              <Text style={[styles.menuItemText, { color: theme.text }]}>Edit</Text>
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
    </Modal>
  );
};

// Custom memo comparison for HabitDetailModal - re-render on streak or visible changes
const areHabitDetailModalPropsEqual = (
  prevProps: HabitDetailModalProps,
  nextProps: HabitDetailModalProps
): boolean => {
  return (
    prevProps.visible === nextProps.visible &&
    (prevProps.habit?.id === nextProps.habit?.id &&
      prevProps.habit?.title === nextProps.habit?.title &&
      prevProps.habit?.streak === nextProps.habit?.streak && // ✅ Streak comparison - trigger re-render on streak change
      prevProps.habit?.color === nextProps.habit?.color) &&
    prevProps.habitLogsMap === nextProps.habitLogsMap &&
    prevProps.theme === nextProps.theme
  );
};

const MemoizedHabitDetailModal = React.memo(HabitDetailModal, areHabitDetailModalPropsEqual);

const styles = StyleSheet.create({
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  modalContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: Math.min(screenHeight * 0.97, 920),
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: 'hidden',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  blurBackground: { flex: 1 },
  modalContent: {
    flex: 1,
    backgroundColor: 'rgba(18, 18, 20, 0.9)',
    overflow: 'hidden',
    justifyContent: 'space-between',
  },
  contentArea: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    paddingBottom: 20,
    flex: 1,
  },

  // HEADER
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, height: 60, paddingHorizontal: 4 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  iconContainer: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  headerText: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#fff', marginBottom: 2 },
  headerDescription: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  closeBtn: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  menuBtn: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  // Repositioned icons container above calendar weekday row
  calendarHeaderActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginBottom: 8, paddingHorizontal: 4 },

  // HEATMAP
  heatmapSection: { marginBottom: 8, flexShrink: 0 },
  heatmapContainer: { gap: 1 },
  monthLabelsRowContainer: { flexDirection: 'row', marginBottom: 3, gap: 0 },
  monthLabelsPlaceholder: { width: 28, flexShrink: 0 },
  monthLabelsScroll: { flex: 1 },
  monthLabelsRow: { flexDirection: 'row', justifyContent: 'flex-start', paddingHorizontal: 0, gap: 0 },
  monthLabel: { fontSize: 9, color: '#aaa', fontWeight: '700', textAlign: 'center' },
  heatmapGridWrapper: { flexDirection: 'row', gap: 4, minHeight: 80, zIndex: 10 },
  weekdayLabelsColumn: { width: 28, justifyContent: 'space-around', paddingVertical: 2 },
  weekdayLabel: { fontSize: 9, color: '#666', fontWeight: '600', height: 10, textAlignVertical: 'center' },
  heatmapGridContent: { flexDirection: 'column', gap: 1.5, paddingVertical: 2 },
  heatmapGridContentScroll: { flex: 1, minHeight: 80, zIndex: 10 },
  heatmapRow: { flexDirection: 'row', gap: 1.5, minHeight: 12 },
  heatmapCell: { width: 11, height: 11, borderRadius: 2.5, minWidth: 11, minHeight: 11 },

  // CONTROLS
  controlsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, height: 44 },
  leftControls: { flexDirection: 'row', gap: 6 },
  rightControls: { flexDirection: 'row', gap: 6 },
  pillBtn: { backgroundColor: '#1f1f22', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  flameBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  pillBtnText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  iconBtnOutline: { backgroundColor: '#1f1f22', width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },

  // DIVIDER
  divider: { height: 1, backgroundColor: '#1f1f22', marginHorizontal: -16, marginBottom: 8 },

  // CALENDAR
  calendarSection: { minHeight: 340, paddingHorizontal: 4, marginBottom: 12, zIndex: 5 },
  calendarContainer: { gap: 6, paddingVertical: 4 },
  weekdayHeader: { flexDirection: 'row', marginBottom: 12, gap: 2 },
  weekdayCell: { flex: 1, alignItems: 'center', paddingVertical: 6, height: 32 },
  weekdayText: { fontSize: 13, color: '#666', fontWeight: '600', letterSpacing: 0.5 },
  calendarWeekRow: { flexDirection: 'row', marginBottom: 8, gap: 2, justifyContent: 'space-between' },
  calendarDateCell: { flex: 1, minHeight: 50, justifyContent: 'center', alignItems: 'center', borderRadius: 10, aspectRatio: 1 },
  calendarDateText: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  todayDot: { width: 4, height: 4, borderRadius: 2, position: 'absolute', bottom: 6 },

  // FOOTER
  footerNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16, minHeight: 54, borderTopWidth: 1, borderTopColor: '#1f1f22' },
  dateDisplay: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#1f1f22', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  dateDisplayText: { fontSize: 12, color: '#fff', fontWeight: '600' },
  navArrows: { flexDirection: 'row', gap: 6 },
  arrowBtn: { width: 32, height: 32, backgroundColor: '#1f1f22', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },

  // MENU MODAL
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

export default MemoizedHabitDetailModal;

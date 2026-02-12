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

// CompressedHeatmapGrid: 26 columns × 7 rows (2-week per column, 4 months)
const CompressedHeatmapGrid = React.memo(function CompressedHeatmapGrid({ habitId, habitLogsMap, habitColor }: any) {
  const today = new Date();
  const todayDate = getTodayDate();
  
  // Generate 26 columns of 7-day cells
  const gridData: any[][] = Array(7).fill(null).map(() => []);
  
  // Go back 13 weeks (26 × 7 days / 2 per column = ~6 months)
  let currentDate = new Date(today);
  currentDate.setDate(currentDate.getDate() - 182); // ~26 weeks back
  
  for (let col = 0; col < 26; col++) {
    for (let row = 0; row < 7; row++) {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`;
      const log = habitLogsMap.get(`${habitId}|${dateStr}`);
      gridData[row].push({
        dateStr,
        isCompleted: !!log?.completed,
        isFuture: dateStr > todayDate,
        isToday: dateStr === todayDate,
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }

  return (
    <View style={styles.heatmapContainer}>
      <View style={styles.monthLabelsRow}>
        {['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'].map((m, idx) => (
          <Text key={m} style={[styles.monthLabel, { marginLeft: idx === 0 ? 0 : idx % 2 === 0 ? 20 : 0 }]}>{m}</Text>
        ))}
      </View>

      <View style={styles.heatmapGridWrapper}>
        <View style={styles.weekdayLabelsColumn}>
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
            <Text key={d} style={styles.weekdayLabel}>{d}</Text>
          ))}
        </View>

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
                    },
                  ]}
                />
              ))}
            </View>
          ))}
        </View>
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
const HabitDetailModal = React.memo(function HabitDetailModal({ visible, habit, habitLogsMap, theme, onClose, onDayPress, onEdit, onDelete }: HabitDetailModalProps) {
  const { showConfirm } = useAlert();
  const [showMenu, setShowMenu] = useState(false);
  const today = new Date();
  const [displayedYear, setDisplayedYear] = useState(today.getFullYear());
  const [displayedMonth, setDisplayedMonth] = useState(today.getMonth() + 1);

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

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (evt: GestureResponderEvent, gestureState: PanResponderGestureState) => {
        const { dx, dy } = gestureState;
        return Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy);
      },
      onPanResponderRelease: (evt: GestureResponderEvent, gestureState: PanResponderGestureState) => {
        const { dx } = gestureState;
        if (Math.abs(dx) > 40) {
          if (dx > 0) {
            setDisplayedMonth((prev) => (prev === 1 ? (setDisplayedYear((y) => y - 1), 12) : prev - 1));
          } else {
            setDisplayedMonth((prev) => (prev === 12 ? (setDisplayedYear((y) => y + 1), 1) : prev + 1));
          }
        }
      },
    })
  ).current;

  const handlePreviousMonth = useCallback(() => {
    setDisplayedMonth((prev) => (prev === 1 ? (setDisplayedYear((y) => y - 1), 12) : prev - 1));
  }, []);

  const handleNextMonth = useCallback(() => {
    setDisplayedMonth((prev) => (prev === 12 ? (setDisplayedYear((y) => y + 1), 1) : prev + 1));
  }, []);

  useEffect(() => {
    if (visible) {
      const currentDate = new Date();
      setDisplayedYear(currentDate.getFullYear());
      setDisplayedMonth(currentDate.getMonth() + 1);
    }
  }, [visible]);

  if (!habit) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: 'rgba(0,0,0,0.35)' }]} onPress={onClose} />

      <View style={styles.modalContainer} {...panResponder.panHandlers}>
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
                <CompressedHeatmapGrid habitId={habit.id} habitLogsMap={habitLogsMap} habitColor={habit.color} />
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

              {/* CALENDAR with repositioned icons */}
              <View style={styles.calendarSection}>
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
});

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
  heatmapContainer: { gap: 3 },
  monthLabelsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 26, marginBottom: 1 },
  monthLabel: { fontSize: 8, color: '#555', fontWeight: '500', width: 18 },
  heatmapGridWrapper: { flexDirection: 'row', gap: 4 },
  weekdayLabelsColumn: { width: 24, justifyContent: 'space-around' },
  weekdayLabel: { fontSize: 8, color: '#555', fontWeight: '500', height: 8, textAlignVertical: 'center' },
  heatmapGridContent: { flex: 1, gap: 1 },
  heatmapRow: { flexDirection: 'row', gap: 1 },
  heatmapCell: { width: 9, height: 9, borderRadius: 2 },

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
  calendarSection: { minHeight: 340, paddingHorizontal: 4, marginBottom: 12 },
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

export default HabitDetailModal;
